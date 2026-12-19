import mongoose from 'mongoose';

const grocerySchema = new mongoose.Schema({
    householdId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Household',
        required: true,
        index: true
    },
    itemName: {
        type: String,
        required: true,
        trim: true
    },
    quantity: {
        type: String,
        required: true,
        trim: true
    },
    addedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    purchased: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

export default mongoose.model('Grocery', grocerySchema);