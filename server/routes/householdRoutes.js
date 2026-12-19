import express from 'express';
import crypto from 'crypto';
import Household from '../models/Household.js';
import { protect } from '../middleware/auth.js';
import { householdAuth } from '../middleware/householdAuth.js';

const router = express.Router();

router.use(protect);

// Create household
router.post('/', async (req, res, next) => {
    try {
        const { name } = req.body;

        if (typeof name !== 'string' ||
            !name.trim() ||
            name.length > 100) {

            return res.status(400).json({
                message: 'Enter a valid household name'
            });
        }

        const inviteCode = crypto.randomBytes(6)
            .toString('hex')
            .toUpperCase();

        const household = await Household.create({
            name: name.trim(),
            inviteCode,
            adminId: req.user._id,
            members: [req.user._id]
        });

        res.status(201).json(household);

    } catch (error) {
        next(error);
    }
});

// Join household
router.post('/join', async (req, res, next) => {
    try {
        const { inviteCode } = req.body;

        if (typeof inviteCode !== 'string' ||
            !inviteCode.trim()) {

            return res.status(400).json({
                message: 'Invitation code is required'
            });
        }

        const household = await Household.findOneAndUpdate(
            {
                inviteCode: inviteCode.trim().toUpperCase()
            },
            {
                $addToSet: {
                    members: req.user._id
                }
            },
            { new: true }
        );

        if (!household) {
            return res.status(404).json({
                message: 'Invalid invitation code'
            });
        }

        res.json(household);

    } catch (error) {
        next(error);
    }
});

// Get user's households
router.get('/', async (req, res, next) => {
    try {
        const households = await Household.find({
            members: req.user._id
        }).populate('members', 'name email');

        res.json(households);

    } catch (error) {
        next(error);
    }
});

// Get specific household
router.get('/:householdId', householdAuth, async (req, res, next) => {
    try {
        await req.household.populate('members', 'name email');

        res.json(req.household);

    } catch (error) {
        next(error);
    }
});

export default router;