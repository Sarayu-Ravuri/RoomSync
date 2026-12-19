import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    message: {
        message: 'Too many attempts. Try again later.'
    }
});

const generateToken = (id) => {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );
};

// Register
router.post('/register', authLimiter, [
    body('name').isString().trim().isLength({ min: 2, max: 80 }),
    body('email').isEmail().trim().toLowerCase(),
    body('password').isString().isLength({ min: 8, max: 72 })
], async (req, res, next) => {

    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                message: 'Enter a valid name, email and password (minimum 8 characters)'
            });
        }

        const { name, email, password } = req.body;

        if (Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(400).json({
                message: 'Password is too long'
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        res.status(201).json({
            token: generateToken(user._id),
            user: {
                _id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        next(error);
    }
});

// Login
router.post('/login', authLimiter, [
    body('email').isEmail().trim().toLowerCase(),
    body('password').isString().notEmpty()
], async (req, res, next) => {

    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                message: 'Invalid email or password'
            });
        }

        const { email, password } = req.body;

        const user = await User.findOne({ email })
            .select('+password');

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        res.json({
            token: generateToken(user._id),
            user: {
                _id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        next(error);
    }
});

// Get logged-in user
router.get('/me', protect, (req, res) => {
    res.json(req.user);
});

export default router;