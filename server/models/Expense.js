import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
    householdId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Household',
        required: true,
        index: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    amount: {
        type: Number,
        required: true,
        min: 1,
        validate: Number.isSafeInteger
    },
    category: {
        type: String,
        enum: [
            'Rent',
            'Groceries',
            'Electricity',
            'Internet',
            'Maintenance',
            'Other'
        ],
        default: 'Other'
    },
    paidBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    splits: [{
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        amount: {
            type: Number,
            required: true,
            min: 0,
            validate: Number.isSafeInteger
        }
    }],
    date: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });
expenseSchema.index({
    householdId: 1,
    date: -1
});
export default mongoose.model('Expense', expenseSchema);