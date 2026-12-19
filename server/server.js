import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import householdRoutes from './routes/householdRoutes.js';
import activityRoutes from './routes/activityRoutes.js';

dotenv.config();

const app = express();

app.use(helmet());

// Allowed frontend origins
const allowedOrigins = [
    process.env.CLIENT_URL,
    'http://localhost:5173',
    'http://127.0.0.1:5173'
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        const error = new Error('Origin not allowed by CORS');
        error.statusCode = 403;

        callback(error);
    }
}));

app.use(express.json({ limit: '100kb' }));

// Test route
app.get('/', (req, res) => {
    res.json({
        message: 'RoomSync API is running'
    });
});

// Database health check
app.get('/api/health', (req, res) => {
    const connected = mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        success: connected,
        message: connected
            ? 'Server is healthy'
            : 'Database unavailable',
        database: connected
            ? 'connected'
            : 'disconnected'
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/households', householdRoutes);
app.use(
    '/api/households/:householdId',
    activityRoutes
);
// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.message);

    const status = err.statusCode || err.status || 500;

    res.status(status).json({
        success: false,
        message: status >= 500
            ? 'Internal server error'
            : err.message
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();