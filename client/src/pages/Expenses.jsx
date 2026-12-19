import { useState } from 'react';

import {
    Plus,
    Pencil,
    Wallet,
    Search
} from 'lucide-react';

import api, {
    formatCurrency
} from '../services/api';

import useHouseholdData from '../hooks/useHouseholdData';
import DeleteButton from '../components/DeleteButton';

const categories = [
    'Rent',
    'Groceries',
    'Electricity',
    'Internet',
    'Maintenance',
    'Other'
];

function Expenses({ user, household }) {
    const {
        data,
        loading,
        busy,
        error,
        setError,
        mutate
    } = useHouseholdData(
        household._id,
        'expenses'
    );

    const expenses = data.expenses || [];

    const [form, setForm] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');

    const memberName = id =>
        household.members.find(
            member => member._id === id
        )?.name || 'Household member';

    const openForm = () => {
        const today = new Date();

        const localDate = new Date(
            today.getTime() -
            today.getTimezoneOffset() * 60000
        ).toISOString().slice(0, 10);

        setEditingId(null);
        setError('');

        setForm({
            title: '',
            amount: '',
            category: 'Groceries',
            paidBy: user._id,
            participants: household.members.map(
                member => member._id
            ),
            date: localDate
        });
    };

    const handleEdit = expense => {
        setEditingId(expense._id);
        setError('');

        setForm({
            title: expense.title,
            amount: (expense.amount / 100).toFixed(2),
            category: expense.category,
            paidBy: expense.paidBy,
            participants: expense.splits.map(
                split => split.userId
            ),
            date: expense.date.slice(0, 10)
        });
    };

    const updateField = e => {
        setForm(current => ({
            ...current,
            [e.target.name]: e.target.value
        }));
    };

    const toggleParticipant = id => {
        setForm(current => ({
            ...current,
            participants: current.participants.includes(id)
                ? current.participants.filter(
                    memberId => memberId !== id
                )
                : [...current.participants, id]
        }));
    };

    const handleSubmit = async e => {
        e.preventDefault();

        if (form.participants.length === 0) {
            setError('Select at least one participant');
            return;
        }

        const success = await mutate(base =>
            editingId
                ? api.put(
                    `${base}/expenses/${editingId}`,
                    form
                )
                : api.post(`${base}/expenses`, form)
        );

        if (success) {
            setForm(null);
            setEditingId(null);
        }
    };

    const filtered = expenses.filter(expense =>
        expense.title.toLowerCase().includes(
            search.toLowerCase()
        ) &&
        (
            categoryFilter === 'All' ||
            expense.category === categoryFilter
        )
    );

    const total = expenses.reduce(
        (sum, expense) => sum + expense.amount,
        0
    );
const totalPaise = Math.round(
    Number(form?.amount || 0) * 100
);

const participantCount =
    form?.participants.length || 0;

const baseShare = participantCount
    ? Math.floor(totalPaise / participantCount)
    : 0;

const remainder = participantCount
    ? totalPaise % participantCount
    : 0;
    return (
        <div className="page-content">

            <div className="page-toolbar">

                <div>
                    <h1>Shared expenses</h1>
                    <p className="muted">
                        Track and split household spending.
                    </p>
                </div>

                <button
                    className="btn-primary"
                    onClick={openForm}
                    disabled={busy}
                >
                    <Plus size={18} />
                    Add expense
                </button>

            </div>

            <div className="summary-banner">
                <Wallet size={28} />

                <div>
                    <span>Total household spending</span>
                    <h2>{formatCurrency(total)}</h2>
                </div>
            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {form && (
                <section className="panel">

                    <div className="panel-heading">

                        <h2>
                            {editingId
                                ? 'Edit expense'
                                : 'New expense'}
                        </h2>

                        <button
                            className="text-button"
                            onClick={() => setForm(null)}
                            disabled={busy}
                        >
                            Cancel
                        </button>

                    </div>

                    <form
                        className="form-stack"
                        onSubmit={handleSubmit}
                    >

                        <div className="form-grid">

                            <div className="form-group">
                                <label>Expense title</label>

                                <input
                                    name="title"
                                    value={form.title}
                                    onChange={updateField}
                                    placeholder="e.g. Electricity bill"
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Amount (₹)</label>

                                <input
                                    name="amount"
                                    type="number"
                                    inputMode="decimal"
                                    min="0.01"
                                    max="10000000"
                                    step="0.01"
                                    value={form.amount}
                                    onChange={updateField}
                                    placeholder="0.00"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Category</label>

                                <select
                                    name="category"
                                    value={form.category}
                                    onChange={updateField}
                                >
                                    {categories.map(category => (
                                        <option key={category}>
                                            {category}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Paid by</label>

                                <select
                                    name="paidBy"
                                    value={form.paidBy}
                                    onChange={updateField}
                                    required
                                >
                                    {household.members.map(member => (
                                        <option
                                            key={member._id}
                                            value={member._id}
                                        >
                                            {member.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Expense date</label>

                                <input
                                    type="date"
                                    name="date"
                                    value={form.date}
                                    onChange={updateField}
                                    required
                                />
                            </div>

                        </div>

                        <div className="form-group">

                            <label>Split equally among</label>

                            <div className="participant-list">

                                {household.members.map(member => (
                                    <label
                                        className="participant"
                                        key={member._id}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={
                                                form.participants.includes(
                                                    member._id
                                                )
                                            }
                                            onChange={() =>
                                                toggleParticipant(
                                                    member._id
                                                )
                                            }
                                        />

                                        {member.name}

                                    </label>
                                ))}

                            </div>

                            {form.amount &&
                                Number(form.amount) > 0 &&
                                form.participants.length > 0 && (
                                    <p className="muted">
    {remainder === 0
        ? `${participantCount} members pay ${
            formatCurrency(baseShare)
        } each`
        : `${remainder} member(s) pay ${
            formatCurrency(baseShare + 1)
        } and ${
            participantCount - remainder
        } member(s) pay ${
            formatCurrency(baseShare)
        }`}
</p>
                                )}

                        </div>

                        <button
                            className="btn-primary"
                            type="submit"
                            disabled={busy}
                        >
                            {busy
                                ? 'Saving...'
                                : 'Save expense'}
                        </button>

                    </form>

                </section>
            )}

            <section className="panel">

                <div className="panel-heading">
                    <h2>Expense history</h2>
                    <span className="muted">
                        {filtered.length} expenses
                    </span>
                </div>

                <div className="filter-bar">

                    <div className="input-icon">
                        <Search size={17} />

                        <input
                            placeholder="Search expenses..."
                            value={search}
                            onChange={e =>
                                setSearch(e.target.value)
                            }
                        />
                    </div>

                    <select
                        aria-label="Filter expenses by category"
                        value={categoryFilter}
                        onChange={e =>
                            setCategoryFilter(e.target.value)
                        }
                    >
                        <option value="All">
                            All categories
                        </option>

                        {categories.map(category => (
                            <option key={category}>
                                {category}
                            </option>
                        ))}
                    </select>

                </div>

                {loading ? (
                    <div className="loading-state">
                        Loading expenses...
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="empty-state">
                        No matching expenses.
                    </div>
                ) : (
                    <div className="table-container">

                        <table className="data-table">

                            <thead>
                                <tr>
                                    <th>Expense</th>
                                    <th>Paid by</th>
                                    <th>Amount</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filtered.map(expense => (
                                    <tr key={expense._id}>

                                        <td>
                                            <strong>
                                                {expense.title}
                                            </strong>

                                            <small>
                                                {expense.category}
                                                {' · '}
                                                {expense.splits.length}
                                                {' participants'}
                                            </small>
                                        </td>

                                        <td>
                                            {memberName(expense.paidBy)}
                                        </td>

                                        <td>
                                            <strong>
                                                {formatCurrency(
                                                    expense.amount
                                                )}
                                            </strong>
                                        </td>

                                        <td>
                                            {expense.date.slice(0, 10)}
                                        </td>

                                        <td>

                                            <div className="table-actions">

                                                <button
                                                    className="action-button"
                                                    aria-label="Edit expense"
                                                    title="Edit expense"
                                                    disabled={busy}
                                                    onClick={() =>
                                                        handleEdit(expense)
                                                    }
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <DeleteButton
                                                    disabled={busy}
                                                    onDelete={() =>
                                                        mutate(base =>
                                                            api.delete(
                                                                `${base}/expenses/${expense._id}`
                                                            )
                                                        )
                                                    }
                                                />

                                            </div>

                                        </td>

                                    </tr>
                                ))}

                            </tbody>

                        </table>

                    </div>
                )}

            </section>

        </div>
    );
}

export default Expenses;