import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import dotenv from 'dotenv';
import { sendMessageToGemini, searchProductsWithAI } from './geminiEngine.js';
import { initDb } from './db.js';

// Auth & Escrow controllers
import * as authController from './controllers/authController.js';
import * as escrowController from './controllers/escrowController.js';
import { authMiddleware } from './middleware/auth.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 8080; // GCP standard is 8080

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendPath = path.join(__dirname, '../../dist');

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// --- Initial Database Setup ---
const startServer = async () => {
    try {
        await initDb();
        console.log('✅ Connected to database');

        // Only listen if not running in a serverless environment like Vercel
        if (!process.env.VERCEL) {
            app.listen(port, () => {
                console.log(`🚀 Deal.Post Backend running on http://localhost:${port}`);
            });
        }
    } catch (err) {
        console.error('❌ Failed to connect to database', err);
        if (!process.env.VERCEL) {
            app.listen(port, () => {
                console.warn(`🚀 Deal.Post Backend (DEGRADED MODE - NO DB) running on http://localhost:${port}`);
            });
        }
    }
};

// In Vercel, we might need to export the app and handle initialization differently
// but this setup works for both local and serverless if initDb is fast.
startServer();

export default app;

// --- API Endpoints ---

// 1. Health & Status
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', server: 'Deal.Post Secure API' });
});

// 2. Authentication (Security)
app.post('/api/auth/register', authController.register);
app.post('/api/auth/login', authController.login);
app.get('/api/auth/me', authMiddleware, authController.getMe);

// 3. AI Features (Gemini)
app.post('/api/chat', async (req, res) => {
    try {
        const { history, message, image, location } = req.body;
        const response = await sendMessageToGemini(history, message, image, location);
        res.json(response);
    } catch (error: any) {
        console.error("Chat API Error:", error);
        res.status(500).json({ error: error.message || "AI service failed" });
    }
});

app.get('/api/products/search', async (req, res) => {
    try {
        const query = req.query.q as string;
        const location = req.query.location as string;

        if (!query) {
            return res.status(400).json({ error: "Missing query" });
        }

        const results = await searchProductsWithAI(query, location);
        res.json(results);
    } catch (error: any) {
        console.error("Search API Error:", error);
        res.status(500).json({ error: "Search failed" });
    }
});

// 4. Escrow Payment Gateway
app.post('/api/escrow/order', authMiddleware, escrowController.createOrder);
app.post('/api/escrow/pay', authMiddleware, escrowController.payToEscrow);
app.post('/api/escrow/release', authMiddleware, escrowController.releaseFundsToSeller);
app.get('/api/escrow/my-orders', authMiddleware, escrowController.getMyOrders);

// 5. User-posted Deals (Now database integrated)
import DealModel from './models/Deal.model.js';
import UserModel from './models/User.model.js';

app.get('/api/deals', async (req, res) => {
    try {
        const deals = await DealModel.findAll({
            include: [{ model: UserModel, as: 'seller', attributes: ['name', 'avatar'] }],
            order: [['createdAt', 'DESC']]
        });
        // Map to frontend Product format
        const mapped = deals.map((d: any) => ({
            id: d.id,
            title: d.title,
            description: d.description,
            price: d.price,
            originalPrice: d.originalPrice,
            category: d.category,
            brand: d.brand,
            rating: d.rating,
            reviews: d.reviews,
            image: d.image,
            sellerId: d.sellerId,
            postedAt: d.createdAt,
        }));
        res.json(mapped);
    } catch (error) {
        console.error("Fetch deals error:", error);
        res.status(500).json({ error: "Failed to fetch deals" });
    }
});

app.post('/api/deals', authMiddleware, async (req: any, res: any) => {
    try {
        const { title, description, price, originalPrice, category, brand, image, rating, reviews } = req.body;
        if (!req.user) return res.status(401).json({ error: 'Auth required' });

        if (!title || price === undefined) {
            return res.status(400).json({ error: 'Title and price are required' });
        }

        const deal = await DealModel.create({
            title,
            description: description || '',
            price: parseFloat(price),
            originalPrice: originalPrice ? parseFloat(originalPrice) : null,
            category: category || 'Other',
            brand: brand || null,
            rating: rating || 0,
            reviews: reviews || 0,
            image: image || null,
            sellerId: req.user.id
        });

        // Return in frontend-compatible format
        res.status(201).json({
            id: deal.id,
            title: deal.title,
            description: deal.description,
            price: deal.price,
            originalPrice: deal.originalPrice,
            category: deal.category,
            brand: deal.brand,
            rating: deal.rating,
            reviews: deal.reviews,
            image: deal.image,
            sellerId: deal.sellerId,
            postedAt: (deal as any).createdAt,
        });
    } catch (error) {
        console.error("Post deal error:", error);
        res.status(500).json({ error: "Failed to post deal" });
    }
});

// 6. Serve Frontend Static Files
app.use(express.static(frontendPath));

// 7. SPA Catch-all (MUST be last)
app.get('*', (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
});
