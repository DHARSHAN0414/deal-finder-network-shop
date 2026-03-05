import { DataTypes, Model } from 'sequelize';
import sequelize from '../db.js';
import UserModel from './User.model.js';
import DealModel from './Deal.model.js';

export enum OrderStatus {
    CREATED = 'CREATED',
    PAID = 'PAID', // Funds in Escrow
    SHIPPED = 'SHIPPED',
    COMPLETED = 'COMPLETED', // Funds released to Seller
    CANCELLED = 'CANCELLED',
    DISPUTED = 'DISPUTED'
}

export class OrderModel extends Model {
    public id!: string;
    public buyerId!: string;
    public sellerId!: string;
    public dealId!: string;
    public amount!: number;
    public status!: OrderStatus;
    public escrowWalletId?: string; // For blockchain integration in future
    public trackingNumber?: string;
}

OrderModel.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    buyerId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: UserModel,
            key: 'id',
        },
    },
    sellerId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: UserModel,
            key: 'id',
        },
    },
    dealId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: DealModel,
            key: 'id',
        },
    },
    amount: {
        type: DataTypes.FLOAT,
        allowNull: false,
    },
    status: {
        type: DataTypes.ENUM(...Object.values(OrderStatus)),
        defaultValue: OrderStatus.CREATED,
    },
    escrowWalletId: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    trackingNumber: {
        type: DataTypes.STRING,
        allowNull: true,
    },
}, {
    sequelize,
    modelName: 'Order',
    tableName: 'orders',
});

// Relationships
UserModel.hasMany(OrderModel, { foreignKey: 'buyerId', as: 'purchases' });
UserModel.hasMany(OrderModel, { foreignKey: 'sellerId', as: 'sales' });
OrderModel.belongsTo(UserModel, { as: 'buyer', foreignKey: 'buyerId' });
OrderModel.belongsTo(UserModel, { as: 'seller', foreignKey: 'sellerId' });
OrderModel.belongsTo(DealModel, { as: 'deal', foreignKey: 'dealId' });

export default OrderModel;
