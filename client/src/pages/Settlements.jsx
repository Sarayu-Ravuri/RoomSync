import { useState } from 'react';

import {
    ArrowRight,
    ArrowLeftRight,
    CheckCircle2
} from 'lucide-react';

import api, {
    formatCurrency
} from '../services/api';

import useHouseholdData from '../hooks/useHouseholdData';
import DeleteButton from '../components/DeleteButton';

function Settlements({ user, household }) {
    const {
        data,
        loading,
        busy,
        error,
        setError,
        mutate
    } = useHouseholdData(
        household._id,
        'balances,settlements'
    );

    const balances = data.balances?.balances || [];

    const suggestions =
        data.balances?.suggestedPayments || [];

    const settlements = data.settlements || [];

    const [paidTo, setPaidTo] = useState('');
    const [amount, setAmount] = useState('');

    const memberName = id =>
        household.members.find(
            member => member._id === id
        )?.name || 'Household member';

    const myBalance = balances.find(
        member => member.userId === user._id
    )?.balance ?? 0;

    const creditors = balances.filter(member =>
        member.balance > 0 &&
        member.userId !== user._id
    );

    const receiverBalance = creditors.find(
        member => member.userId === paidTo
    )?.balance ?? 0;

    const maximumPayment = Math.min(
        Math.max(0, -myBalance),
        receiverBalance
    );

    const handleSettlement = async e => {
        e.preventDefault();
        const amountPaise = Math.round(
    Number(amount) * 100
);

if (
    !/^\d+(\.\d{1,2})?$/.test(amount) ||
    !Number.isSafeInteger(amountPaise) ||
    amountPaise <= 0
) {
    setError('Enter a valid payment amount');
    return;
}

if (amountPaise > maximumPayment) {
    setError(
        'Payment amount exceeds the outstanding balance'
    );
    return;
}

        const success = await mutate(base =>
            api.post(`${base}/settlements`, {
                paidTo,
                amount
            })
        );

        if (success) {
            setPaidTo('');
            setAmount('');
        }
    };

    if (loading) {
        return (
            <div className="loading-state">
                Loading balances...
            </div>
        );
    }

    return (
        <div className="page-content">

            <div className="page-toolbar">
                <div>
                    <h1>Balances & settlements</h1>
                    <p className="muted">
                        See what everyone owes and record repayments.
                    </p>
                </div>
            </div>

            <div className="summary-banner">

                <ArrowLeftRight size={28} />

                <div>

                    <span>
                        {myBalance < 0
                            ? 'Your outstanding debt'
                            : myBalance > 0
                                ? 'You are owed'
                                : 'Your balance'}
                    </span>

                    <h2>
                        {formatCurrency(Math.abs(myBalance))}
                    </h2>

                </div>

            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <section className="panel">

                <div className="panel-heading">
                    <h2>Household balances</h2>
                </div>

                {balances.map(member => (
                    <div
                        key={member.userId}
                        className="activity-row"
                    >

                        <div className="avatar">
                            {memberName(member.userId)[0]}
                        </div>

                        <div className="activity-details">
                            <strong>
                                {memberName(member.userId)}
                                {member.userId === user._id
                                    ? ' (You)'
                                    : ''}
                            </strong>

                            <small>
                                {member.balance > 0
                                    ? 'Should receive'
                                    : member.balance < 0
                                        ? 'Owes'
                                        : 'Settled'}
                            </small>
                        </div>

                        <strong
                            className={
                                member.balance < 0
                                    ? 'negative'
                                    : 'positive'
                            }
                        >
                            {member.balance > 0 ? '+' : ''}
                            {formatCurrency(member.balance)}
                        </strong>

                    </div>
                ))}

            </section>

            <section className="panel">

                <div className="panel-heading">
                    <h2>Suggested payments</h2>
                </div>

                {suggestions.length === 0 ? (
                    <div className="empty-state">
                        <CheckCircle2 size={32} />
                        <p>No outstanding repayments.</p>
                    </div>
                ) : (
                    suggestions.map((payment, index) => (
                        <div
                            className="payment-row"
                            key={index}
                        >

                            <div className="payment-people">
                                <strong>
                                    {memberName(payment.paidBy)}
                                </strong>

                                <ArrowRight size={17} />

                                <strong>
                                    {memberName(payment.paidTo)}
                                </strong>
                            </div>

                            <strong className="positive">
                                {formatCurrency(payment.amount)}
                            </strong>

                            {payment.paidBy === user._id && (
                                <button
                                    className="btn-secondary"
                                    disabled={busy}
                                    onClick={() => {
                                        setPaidTo(payment.paidTo);

                                        setAmount(
                                            (payment.amount / 100)
                                                .toFixed(2)
                                        );
                                    }}
                                >
                                    Use amount
                                </button>
                            )}

                        </div>
                    ))
                )}

            </section>

            {myBalance < 0 && (
                <section className="panel">

                    <div className="panel-heading">
                        <h2>Record a repayment</h2>
                    </div>

                    <p className="muted">
                        Record a payment you have already made.
                        RoomSync does not transfer money.
                    </p>

                    <form
                        className="form-stack"
                        onSubmit={handleSettlement}
                    >

                        <div className="form-grid">

                            <div className="form-group">
                                <label>Paid to</label>

                                <select
                                    value={paidTo}
                                    required
                                    onChange={e => {
                                        setPaidTo(e.target.value);
                                        setAmount('');
                                    }}
                                >
                                    <option value="">
                                        Select roommate
                                    </option>

                                    {creditors.map(member => (
                                        <option
                                            key={member.userId}
                                            value={member.userId}
                                        >
                                            {memberName(member.userId)}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Amount (₹)</label>

                                <input
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    max={maximumPayment / 100}
                                    value={amount}
                                    onChange={e =>
                                        setAmount(e.target.value)
                                    }
                                    required
                                />

                                {paidTo && (
                                    <small className="muted">
                                        Maximum:{' '}
                                        {formatCurrency(maximumPayment)}
                                    </small>
                                )}

                            </div>

                        </div>

                        <button
                            className="btn-primary"
                            type="submit"
                            disabled={
                                busy ||
                                !paidTo ||
                                maximumPayment <= 0
                            }
                        >
                            {busy
                                ? 'Recording...'
                                : 'Record payment'}
                        </button>

                    </form>

                </section>
            )}

            <section className="panel">

                <div className="panel-heading">
                    <h2>Payment history</h2>
                </div>

                {settlements.length === 0 ? (
                    <div className="empty-state">
                        No repayments recorded yet.
                    </div>
                ) : (
                    settlements.map(payment => (
                        <div
                            key={payment._id}
                            className="activity-row"
                        >

                            <div className="activity-icon">
                                <ArrowLeftRight size={19} />
                            </div>

                            <div className="activity-details">
                                <strong>
                                    {memberName(payment.paidBy)}
                                    {' paid '}
                                    {memberName(payment.paidTo)}
                                </strong>

                                <small>
                                    {payment.date.slice(0, 10)}
                                </small>
                            </div>

                            <strong>
                                {formatCurrency(payment.amount)}
                            </strong>

                            {payment.paidBy === user._id && (
                                <DeleteButton
                                    disabled={busy}
                                    onDelete={() =>
                                        mutate(base =>
                                            api.delete(
                                                `${base}/settlements/${payment._id}`
                                            )
                                        )
                                    }
                                />
                            )}

                        </div>
                    ))
                )}

            </section>

        </div>
    );
}

export default Settlements;