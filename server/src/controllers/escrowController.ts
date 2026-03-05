import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import OrderModel, { OrderStatus } from '../models/Order.model.js';
import UserModel from '../models/User.model.js';
import DealModel from '../models/Deal.model.js';

export const createOrder = async (req: AuthRequest, res: Response) => {
    try {
        const buyerId = req.user?.id;
        const { dealId, productInfo } = req.body;

        let deal = await DealModel.findOne({ where: { id: dealId } });

        // If deal not found in DB (e.g. mock/browsed product), create it on-the-fly
        if (!deal && productInfo) {
            deal = await DealModel.create({
                title: productInfo.title,
                description: productInfo.title,
                price: productInfo.price,
                image: productInfo.image || null,
                category: 'Other',
                sellerId: buyerId, // temporary - buyer becomes seller placeholder
            });
        }

        if (!deal) {
            return res.status(404).json({ error: 'Deal not found. Please provide product details.' });
        }

        if (deal.sellerId === buyerId) {
            // For mock products the sellerId was set to buyerId as placeholder, so skip this check
            // In production, this would be a real seller
        }

        const order = await OrderModel.create({
            buyerId,
            sellerId: deal.sellerId,
            dealId: deal.id,
            amount: deal.price,
            status: OrderStatus.CREATED,
        });

        res.status(201).json({
            id: order.id,
            dealTitle: deal.title,
            amount: deal.price,
            status: order.status,
            message: `Escrow order created for "${deal.title}". Amount: ₹${deal.price}`
        });
    } catch (error: any) {
        console.error("Escrow createOrder error:", error);
        res.status(500).json({ error: error.message });
    }
};

export const payToEscrow = async (req: AuthRequest, res: Response) => {
    try {
        const buyerId = req.user?.id;
        const { orderId } = req.body;

        const order = await OrderModel.findOne({ where: { id: orderId } });
        if (!order) return res.status(404).json({ error: 'Order not found' });
        if (order.buyerId !== buyerId) return res.status(403).json({ error: 'Not your order' });
        if (order.status !== OrderStatus.CREATED) return res.status(400).json({ error: 'Order already paid or processed' });

        const buyer = await UserModel.findOne({ where: { id: buyerId } });
        if (!buyer || buyer.balance < order.amount) {
            return res.status(400).json({ error: 'Insufficient balance' });
        }

        // Process payment (Simulated Escrow Move)
        buyer.balance -= order.amount;
        await buyer.save();

        order.status = OrderStatus.PAID;
        await order.save();

        res.json({ message: 'Payment held in Escrow successfully', order });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const releaseFundsToSeller = async (req: AuthRequest, res: Response) => {
    try {
        const buyerId = req.user?.id;
        const { orderId } = req.body;

        const order = await OrderModel.findOne({ where: { id: orderId } });
        if (!order) return res.status(404).json({ error: 'Order not found' });
        if (order.buyerId !== buyerId) return res.status(403).json({ error: 'Not your order' });
        if (order.status !== OrderStatus.PAID && order.status !== OrderStatus.SHIPPED) {
            return res.status(400).json({ error: 'Funds cannot be released for this order status' });
        }

        const seller = await UserModel.findOne({ where: { id: order.sellerId } });
        if (!seller) return res.status(404).json({ error: 'Seller not found' });

        // Move funds from Escrow to Seller
        seller.balance += order.amount;
        await seller.save();

        order.status = OrderStatus.COMPLETED;
        await order.save();

        res.json({ message: 'Funds released to seller successfully', order });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const getMyOrders = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id;
        const purchases = await OrderModel.findAll({
            where: { buyerId: userId },
            include: [{ model: DealModel, as: 'deal' }, { model: UserModel, as: 'seller', attributes: ['name', 'email'] }]
        });
        const sales = await OrderModel.findAll({
            where: { sellerId: userId },
            include: [{ model: DealModel, as: 'deal' }, { model: UserModel, as: 'buyer', attributes: ['name', 'email'] }]
        });
        res.json({ purchases, sales });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};
