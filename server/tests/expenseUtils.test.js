import test from 'node:test';
import assert from 'node:assert/strict';

import {
    toPaise,
    splitEqually,
    calculateBalances,
    suggestPayments
} from '../utils/expenseUtils.js';

test('Convert rupees to paise', () => {
    assert.equal(toPaise('100.50'), 10050);
});

test('Reject invalid currency values', () => {
    assert.equal(toPaise(-100), null);
    assert.equal(toPaise(0), null);
    assert.equal(toPaise('100.005'), null);
    assert.equal(toPaise('abc'), null);
});

test('Split amount equally with correct rounding', () => {
    const splits = splitEqually(
        10000,
        ['A', 'B', 'C']
    );

    assert.deepEqual(
        splits.map(split => split.amount),
        [3334, 3333, 3333]
    );

    assert.equal(
        splits.reduce((sum, split) => sum + split.amount, 0),
        10000
    );
});

test('Calculate balances after expense', () => {
    const balances = calculateBalances(
        ['A', 'B'],
        [{
            paidBy: 'A',
            amount: 10000,
            splits: [
                { userId: 'A', amount: 5000 },
                { userId: 'B', amount: 5000 }
            ]
        }],
        []
    );

    assert.deepEqual(balances, [
        { userId: 'A', balance: 5000 },
        { userId: 'B', balance: -5000 }
    ]);
});

test('Settlement updates outstanding balances', () => {
    const balances = calculateBalances(
        ['A', 'B'],
        [{
            paidBy: 'A',
            amount: 10000,
            splits: [
                { userId: 'A', amount: 5000 },
                { userId: 'B', amount: 5000 }
            ]
        }],
        [{
            paidBy: 'B',
            paidTo: 'A',
            amount: 5000
        }]
    );

    assert.ok(
        balances.every(member => member.balance === 0)
    );
});

test('Generate suggested payments', () => {
    const payments = suggestPayments([
        { userId: 'A', balance: 5000 },
        { userId: 'B', balance: -3000 },
        { userId: 'C', balance: -2000 }
    ]);

    assert.deepEqual(payments, [
        { paidBy: 'B', paidTo: 'A', amount: 3000 },
        { paidBy: 'C', paidTo: 'A', amount: 2000 }
    ]);
});