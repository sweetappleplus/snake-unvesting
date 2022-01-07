import DataType from 'sequelize'

import { Model } from '../types/model.model'

export default (sequelize: Model) => {
    const UnvestingRejectedUsers = sequelize.define(
        'UnvestingRejectedUsers',
        {
            id: {
                type: DataType.INTEGER,
                unique: true,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
                field: 'id'
            },
            users: {
                type: DataType.ARRAY(DataType.STRING), field: 'users'
            },
            timestamp: { type: DataType.BIGINT, field: 'timestamp' },
            },
            {
            tableName: 'unvestingRejectedUsers',
            timestamps: false
        }
    )
    return UnvestingRejectedUsers
}
