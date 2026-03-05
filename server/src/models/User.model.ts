import { DataTypes, Model } from 'sequelize';
import sequelize from '../db.js';

export class UserModel extends Model {
    public id!: string;
    public name!: string;
    public email!: string;
    public password!: string;
    public balance!: number;
    public avatar?: string;
}

UserModel.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true,
        },
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    balance: {
        type: DataTypes.FLOAT,
        defaultValue: 1000.0, // Start with some "fake" funds for demoing escrow
    },
    avatar: {
        type: DataTypes.STRING,
        allowNull: true,
    },
}, {
    sequelize,
    modelName: 'User',
    tableName: 'users',
});

export default UserModel;
