import { DataTypes, Model } from 'sequelize';
import sequelize from '../db.js';
import UserModel from './User.model.js';

export class DealModel extends Model {
    public id!: string;
    public title!: string;
    public description!: string;
    public price!: number;
    public originalPrice?: number;
    public category!: string;
    public brand?: string;
    public rating!: number;
    public reviews!: number;
    public sellerId!: string;
    public image?: string;
}

DealModel.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    price: {
        type: DataTypes.FLOAT,
        allowNull: false,
    },
    originalPrice: {
        type: DataTypes.FLOAT,
        allowNull: true,
    },
    category: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'Other',
    },
    brand: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    rating: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 0,
    },
    reviews: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    sellerId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: UserModel,
            key: 'id',
        },
    },
    image: {
        type: DataTypes.TEXT, // TEXT instead of STRING to support base64 data URLs
        allowNull: true,
    },
}, {
    sequelize,
    modelName: 'Deal',
    tableName: 'deals',
});

// Relationships
UserModel.hasMany(DealModel, { foreignKey: 'sellerId' });
DealModel.belongsTo(UserModel, { as: 'seller', foreignKey: 'sellerId' });

export default DealModel;
