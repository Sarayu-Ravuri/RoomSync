import mongoose from 'mongoose';
import Household from '../models/Household.js';

export const householdAuth = async (req, res, next) => {
    try {
        const { householdId } = req.params;

        if (!mongoose.isValidObjectId(householdId)) {
            return res.status(400).json({
                message: 'Invalid household ID'
            });
        }

        const household = await Household.findOne({
            _id: householdId,
            members: req.user._id
        });

        if (!household) {
            return res.status(404).json({
                message: 'Household not found or access denied'
            });
        }

        req.household = household;

        next();

    } catch (error) {
        next(error);
    }
};