import express from 'express';

import Expense from '../models/Expense.js';
import Settlement from '../models/Settlement.js';
import Chore from '../models/Chore.js';
import Grocery from '../models/Grocery.js';

import { protect } from '../middleware/auth.js';
import { householdAuth } from '../middleware/householdAuth.js';

import {
    toPaise,
    splitEqually,
    calculateBalances,
    suggestPayments
} from '../utils/expenseUtils.js';

import {
    fail,
    validText,
    validId,
    validDate,
    isMember,
    asyncHandler
} from '../utils/validation.js';

const router = express.Router({ mergeParams: true });

router.use(protect, householdAuth);

const categories = [
    'Rent',
    'Groceries',
    'Electricity',
    'Internet',
    'Maintenance',
    'Other'
];

// Find records belonging to the current household
const findRecord = async (Model, req) => {
    if (!validId(req.params.id)) {
        fail('Invalid record ID');
    }

    const record = await Model.findOne({
        _id: req.params.id,
        householdId: req.household._id
    });

    if (!record) {
        fail('Record not found', 404);
    }

    return record;
};

// Validate expense information
const expenseData = (req, existing = null) => {
    const {
        title,
        amount,
        category = 'Other',
        paidBy,
        participants,
        date
    } = req.body || {};

    if (!validText(title)) {
        fail('Enter a valid expense title');
    }

    const amountPaise = toPaise(amount);

    if (amountPaise === null) {
        fail('Enter a valid positive amount');
    }

    if (!categories.includes(category)) {
        fail('Invalid expense category');
    }

    if (!isMember(req.household, paidBy)) {
        fail('Payer must belong to the household');
    }

    const members = participants ??
    (existing
        ? existing.splits.map(split => String(split.userId))
        : req.household.members.map(String));

    if (
        !Array.isArray(members) ||
        members.length === 0 ||
        new Set(members).size !== members.length ||
        !members.every(id => isMember(req.household, id))
    ) {
        fail('Select valid household participants');
    }

    if (date !== undefined && !validDate(date)) {
        fail('Invalid expense date');
    }

    const sameParticipants = existing &&
    existing.splits.length === members.length &&
    existing.splits.every(
        split => members.includes(String(split.userId))
    );

const preserveSplits = existing &&
    existing.amount === amountPaise &&
    sameParticipants;
    return {
    title: title.trim(),
    amount: amountPaise,
    category,
    paidBy,
    splits: preserveSplits
        ? existing.splits
        : splitEqually(amountPaise, members),
    date: date
        ? new Date(date)
        : existing?.date ?? new Date()
};
};


// ================= EXPENSES =================

// Get expenses
router.get('/expenses', asyncHandler(async (req, res) => {
    const expenses = await Expense.find({
        householdId: req.household._id
    }).sort({ date: -1, createdAt: -1 });

    res.json(expenses);
}));

// Add expense
router.post('/expenses', asyncHandler(async (req, res) => {
    const expense = await Expense.create({
        ...expenseData(req),
        householdId: req.household._id
    });

    res.status(201).json(expense);
}));

// Edit expense
router.put('/expenses/:id', asyncHandler(async (req, res) => {
    const expense = await findRecord(Expense, req);

    expense.set(expenseData(req, expense));

    await expense.save();

    res.json(expense);
}));

// Delete expense
router.delete('/expenses/:id', asyncHandler(async (req, res) => {
    const expense = await findRecord(Expense, req);

    await expense.deleteOne();

    res.json({
        message: 'Expense deleted successfully'
    });
}));
// ================= BALANCES =================

router.get('/balances', asyncHandler(async (req, res) => {
    const householdId = req.household._id;

    const [expenses, settlements] = await Promise.all([
        Expense.find({ householdId }),
        Settlement.find({ householdId })
    ]);

    const balances = calculateBalances(
        req.household.members,
        expenses,
        settlements
    );

    res.json({
        balances,
        suggestedPayments: suggestPayments(balances)
    });
}));


// ================= SETTLEMENTS =================

// Get settlement history
router.get('/settlements', asyncHandler(async (req, res) => {
    const settlements = await Settlement.find({
        householdId: req.household._id
    }).sort({ date: -1 });

    res.json(settlements);
}));

// Record a payment
router.post('/settlements', asyncHandler(async (req, res) => {
    const { paidTo, amount } = req.body || {};

    const paidBy = String(req.user._id);

    if (!isMember(req.household, paidTo)) {
        fail('Recipient must belong to the household');
    }

    if (paidBy === paidTo) {
        fail('You cannot pay yourself');
    }

    const amountPaise = toPaise(amount);

    if (amountPaise === null) {
        fail('Enter a valid payment amount');
    }
    const householdId = req.household._id;

const [expenses, settlements] = await Promise.all([
    Expense.find({ householdId }),
    Settlement.find({ householdId })
]);

const balances = calculateBalances(
    req.household.members,
    expenses,
    settlements
);

const payerBalance = balances.find(
    member => member.userId === paidBy
)?.balance ?? 0;

const receiverBalance = balances.find(
    member => member.userId === paidTo
)?.balance ?? 0;

if (payerBalance >= 0) {
    fail('You do not have any outstanding debt');
}

if (receiverBalance <= 0) {
    fail('This member has no outstanding credit');
}

const maximumPayment = Math.min(
    Math.abs(payerBalance),
    receiverBalance
);

if (amountPaise > maximumPayment) {
    fail(
        `Maximum allowed settlement is ₹${(
            maximumPayment / 100
        ).toFixed(2)}`
    );
}

    const settlement = await Settlement.create({
        householdId: req.household._id,
        paidBy,
        paidTo,
        amount: amountPaise
    });

    res.status(201).json(settlement);
}));

// Delete an incorrectly recorded payment
router.delete('/settlements/:id', asyncHandler(async (req, res) => {
    const settlement = await findRecord(Settlement, req);

    if (String(settlement.paidBy) !== String(req.user._id)) {
        fail('Only the payer can delete this settlement', 403);
    }

    await settlement.deleteOne();

    res.json({
        message: 'Settlement deleted successfully'
    });
}));
// ================= CHORES =================

// Get chores
router.get('/chores', asyncHandler(async (req, res) => {
    const chores = await Chore.find({
        householdId: req.household._id
    }).sort({ dueDate: 1 });

    res.json(chores);
}));

// Create chore
router.post('/chores', asyncHandler(async (req, res) => {
    const {
        title,
        description = '',
        assignedTo,
        dueDate,
        priority = 'Medium'
    } = req.body || {};

    if (!validText(title)) {
        fail('Enter a valid chore title');
    }

    if (
        typeof description !== 'string' ||
        description.length > 500
    ) {
        fail('Invalid description');
    }

    if (!isMember(req.household, assignedTo)) {
        fail('Select a valid household member');
    }

    if (!validDate(dueDate)) {
        fail('Select a valid due date');
    }

    if (!['Low', 'Medium', 'High'].includes(priority)) {
        fail('Invalid priority');
    }

    const chore = await Chore.create({
        householdId: req.household._id,
        title: title.trim(),
        description: description.trim(),
        assignedTo,
        dueDate,
        priority,
        createdBy: req.user._id
    });

    res.status(201).json(chore);
}));

// Update chore status
router.patch('/chores/:id', asyncHandler(async (req, res) => {
    const { status } = req.body || {};

    if (![
        'Pending',
        'In Progress',
        'Completed'
    ].includes(status)) {
        fail('Invalid chore status');
    }

    const chore = await findRecord(Chore, req);

    chore.status = status;

    await chore.save();

    res.json(chore);
}));

// Delete chore
router.delete('/chores/:id', asyncHandler(async (req, res) => {
    const chore = await findRecord(Chore, req);

    await chore.deleteOne();

    res.json({
        message: 'Chore deleted successfully'
    });
}));
// ================= GROCERIES =================

// Get grocery list
router.get('/groceries', asyncHandler(async (req, res) => {
    const groceries = await Grocery.find({
        householdId: req.household._id
    }).sort({ purchased: 1, createdAt: -1 });

    res.json(groceries);
}));

// Add grocery item
router.post('/groceries', asyncHandler(async (req, res) => {
    const { itemName, quantity } = req.body || {};

    if (!validText(itemName)) {
        fail('Enter a valid grocery item name');
    }

    if (!validText(quantity, 50)) {
        fail('Enter a valid quantity');
    }

    const grocery = await Grocery.create({
        householdId: req.household._id,
        itemName: itemName.trim(),
        quantity: quantity.trim(),
        addedBy: req.user._id
    });

    res.status(201).json(grocery);
}));

// Mark item as purchased or pending
router.patch('/groceries/:id', asyncHandler(async (req, res) => {
    const { purchased } = req.body || {};

    if (typeof purchased !== 'boolean') {
        fail('Purchased must be true or false');
    }

    const grocery = await findRecord(Grocery, req);

    grocery.purchased = purchased;

    await grocery.save();

    res.json(grocery);
}));

// Delete grocery item
router.delete('/groceries/:id', asyncHandler(async (req, res) => {
    const grocery = await findRecord(Grocery, req);

    await grocery.deleteOne();

    res.json({
        message: 'Grocery item deleted successfully'
    });
}));
// ================= DASHBOARD =================

router.get('/dashboard', asyncHandler(async (req, res) => {
    const householdId = req.household._id;

    const [expenses, settlements, chores, groceries] =
        await Promise.all([
            Expense.find({ householdId }),
            Settlement.find({ householdId }),
            Chore.find({ householdId }),
            Grocery.find({ householdId })
        ]);

    const balances = calculateBalances(
        req.household.members,
        expenses,
        settlements
    );

    const currentMonth = new Date()
        .toISOString()
        .slice(0, 7);

    const monthlyExpenses = expenses.filter(
        expense => expense.date
            .toISOString()
            .slice(0, 7) === currentMonth
    );

    const monthlyTotal = monthlyExpenses.reduce(
        (sum, expense) => sum + expense.amount,
        0
    );

    const categoryTotals = {};

    monthlyExpenses.forEach(expense => {
        categoryTotals[expense.category] =
            (categoryTotals[expense.category] || 0) +
            expense.amount;
    });

    const categoryData = Object.entries(categoryTotals).map(
        ([category, amount]) => ({
            category,
            amount
        })
    );

    const myBalance = balances.find(
        member => member.userId === String(req.user._id)
    )?.balance || 0;

    res.json({
        totalMembers: req.household.members.length,

        monthlyTotal,

        totalExpenses: expenses.reduce(
            (sum, expense) => sum + expense.amount,
            0
        ),

        myBalance,

        pendingChores: chores.filter(
            chore => chore.status !== 'Completed'
        ).length,

        myPendingChores: chores.filter(
            chore =>
                chore.status !== 'Completed' &&
                String(chore.assignedTo) === String(req.user._id)
        ).length,

        completedChores: chores.filter(
            chore => chore.status === 'Completed'
        ).length,

        pendingGroceries: groceries.filter(
            grocery => !grocery.purchased
        ).length,

        categoryData,

        recentExpenses: expenses
            .sort((a, b) => b.date - a.date)
            .slice(0, 5),

        upcomingChores: chores
            .filter(chore => chore.status !== 'Completed')
            .sort((a, b) => a.dueDate - b.dueDate)
            .slice(0, 5),

        balances,

        suggestedPayments: suggestPayments(balances)
    });
}));

export default router;