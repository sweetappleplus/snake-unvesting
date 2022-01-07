// @ts-nocheck
import { Sequelize } from 'sequelize'
import UnvestingLog from './UnvestingLog'
import UnvestingRejectedUsers from './UnvestingRejectedUsers'
import { Cron } from '../../services/cron'

let db: any = {}

const sequelize = new Sequelize(
  process.env.POSTGRES_DB || 'snake',
  process.env.POSTGRES_USER || 'goodt1me',
  process.env.POSTGRES_PASSWORD || 'PostgreSQL',
  {
    host: process.env.POSTGRES_HOST || 'localhost',
    port: process.env.PORT_DB || 5432,
    dialect: 'postgres',
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    },
    query: {
      raw: true
    },
    define: {
      freezeTableName: true
    },
    pool: {
      max: 20,
      min: 0,
      acquire: 180000,
      idle: 10000
    }
  }
)

// const sequelize = new Sequelize(
//   process.env.POSTGRES_DB || 'snakeAnalitycs',
//   process.env.POSTGRES_USER || 'goodt1me',
//   process.env.POSTGRES_PASSWORD || 'PostgreSQL',
//   {
//     host: process.env.POSTGRES_HOST || 'localhost',
//     port: 5432,
//     dialect: 'postgres',
//     query: {
//       raw: true
//     },
//     define: {
//       freezeTableName: true
//     },
//     pool: {
//       max: 20,
//       min: 0,
//       acquire: 180000,
//       idle: 10000
//     }
//   }
// )

Sequelize.postgres.DECIMAL.parse = function (value) {
  return parseFloat(value)
}

var models = [
  UnvestingLog,
  UnvestingRejectedUsers
]

// Initialize models
models.forEach((model) => {
  const seqModel = model(sequelize)
  db[seqModel.name] = seqModel
})

// Apply associations
Object.keys(db).forEach((key) => {
  if ('associate' in db[key]) {
    db[key].associate(db)
  }
})

sequelize.sync().then(() => {
  Cron()
})

db.sequelize = sequelize
db.Sequelize = Sequelize

export default db
