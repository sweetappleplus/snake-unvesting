import DataType from 'sequelize'

import { Model } from '../types/model.model'

export default (sequelize: Model) => {
  const UnvestingLog = sequelize.define(
    'UnvestingLog',
    {
      id: {
        type: DataType.INTEGER,
        unique: true,
        autoIncrement: true,
        allowNull: false,
        field: 'id'
      },
      transactionHash: { type: DataType.STRING, primaryKey: true, unique: true, field: 'transactionHash' },
      address: { type: DataType.STRING, field: 'address' },
      amount: { type: DataType.STRING, field: 'amount' },
      blockNumber: { type: DataType.INTEGER, field: 'blockNumber' },
      timestamp: { type: DataType.BIGINT, field: 'timestamp' },
    },
    {
      tableName: 'unvestingLog',
      timestamps: false
    }
  )
  return UnvestingLog
}
