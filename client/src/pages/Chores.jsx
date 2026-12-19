import { useState } from 'react';

import {
    Plus,
    ClipboardList,
    Calendar,
    UserRound
} from 'lucide-react';

import api from '../services/api';
import useHouseholdData from '../hooks/useHouseholdData';
import DeleteButton from '../components/DeleteButton';

const statuses = [
    'Pending',
    'In Progress',
    'Completed'
];

function Chores({ user, household }) {
    const {
        data,
        loading,
        busy,
        error,
        mutate
    } = useHouseholdData(
        household._id,
        'chores'
    );

    const chores = data.chores || [];

    const [showForm, setShowForm] = useState(false);
    const [filter, setFilter] = useState('All');

    const initialForm = () => ({
        title: '',
        description: '',
        assignedTo: user._id,
        dueDate: '',
        priority: 'Medium'
    });

    const [form, setForm] = useState(initialForm);

    const memberName = id =>
        household.members.find(
            member => member._id === id
        )?.name || 'Household member';

    const handleChange = e => {
        setForm(current => ({
            ...current,
            [e.target.name]: e.target.value
        }));
    };

    const handleSubmit = async e => {
        e.preventDefault();

        const success = await mutate(base =>
            api.post(`${base}/chores`, form)
        );

        if (success) {
            setForm(initialForm());
            setShowForm(false);
        }
    };

    const completed = chores.filter(
        chore => chore.status === 'Completed'
    ).length;

    const pending = chores.filter(
        chore => chore.status === 'Pending'
    ).length;

    const inProgress = chores.filter(
        chore => chore.status === 'In Progress'
    ).length;

    const now = new Date();

const today = new Date(
    now.getTime() -
    now.getTimezoneOffset() * 60000
).toISOString().slice(0, 10);
    const filtered = chores.filter(chore =>
        filter === 'All' ||
        (filter === 'Mine'
            ? chore.assignedTo === user._id
            : chore.status === filter)
    );

    return (
        <div className="page-content">

            <div className="page-toolbar">

                <div>
                    <h1>Household chores</h1>
                    <p className="muted">
                        Share responsibilities and stay organized.
                    </p>
                </div>

                <button
                    className="btn-primary"
                    disabled={busy}
                    onClick={() => setShowForm(!showForm)}
                >
                    <Plus size={18} />
                    Add chore
                </button>

            </div>

            <div className="mini-stats-grid">

                <div className="panel mini-stat">
                    <span className="muted">Pending</span>
                    <h1>{pending}</h1>
                </div>

                <div className="panel mini-stat">
                    <span className="muted">In progress</span>
                    <h1>{inProgress}</h1>
                </div>

                <div className="panel mini-stat">
                    <span className="muted">Completed</span>
                    <h1 className="positive">{completed}</h1>
                </div>

            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {showForm && (
                <section className="panel">

                    <div className="panel-heading">
                        <h2>New household chore</h2>

                        <button
                            className="text-button"
                            disabled={busy}
                            onClick={() => setShowForm(false)}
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
                                <label>Chore title</label>

                                <input
                                    name="title"
                                    placeholder="e.g. Clean the kitchen"
                                    value={form.title}
                                    onChange={handleChange}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Assigned to</label>

                                <select
                                    name="assignedTo"
                                    value={form.assignedTo}
                                    onChange={handleChange}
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
                                <label>Due date</label>

                                <input
                                    name="dueDate"
                                    type="date"
                                    value={form.dueDate}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Priority</label>

                                <select
                                    name="priority"
                                    value={form.priority}
                                    onChange={handleChange}
                                >
                                    <option>Low</option>
                                    <option>Medium</option>
                                    <option>High</option>
                                </select>
                            </div>

                        </div>

                        <div className="form-group">
                            <label>Description</label>

                            <textarea
                                name="description"
                                placeholder="Additional details..."
                                value={form.description}
                                onChange={handleChange}
                                rows={3}
                                maxLength={500}
                            />
                        </div>

                        <button
                            className="btn-primary"
                            disabled={busy}
                            type="submit"
                        >
                            {busy ? 'Saving...' : 'Create chore'}
                        </button>

                    </form>

                </section>
            )}

            <div className="filter-tabs">

                {['All', ...statuses, 'Mine'].map(status => (
                    <button
                        key={status}
                        className={
                            filter === status ? 'active' : ''
                        }
                        onClick={() => setFilter(status)}
                    >
                        {status === 'Mine'
                            ? 'My chores'
                            : status}
                    </button>
                ))}

            </div>

            {loading ? (
                <div className="loading-state">
                    Loading chores...
                </div>
            ) : filtered.length === 0 ? (
                <div className="panel empty-state">
                    No chores found.
                </div>
            ) : (
                <div className="chore-grid">

                    {filtered.map(chore => (
                        <section
                            className="panel chore-card"
                            key={chore._id}
                        >

                            <div className="panel-heading">

                                <div className="activity-icon">
                                    <ClipboardList size={21} />
                                </div>

                                <span
                                    className={
                                        `priority-badge ${
                                            chore.priority.toLowerCase()
                                        }`
                                    }
                                >
                                    {chore.priority} priority
                                </span>

                            </div>

                            <h2>{chore.title}</h2>

                            {chore.description && (
                                <p className="muted">
                                    {chore.description}
                                </p>
                            )}

                            <div className="chore-meta">
                                <UserRound size={16} />
                                {memberName(chore.assignedTo)}
                            </div>

                            <div className="chore-meta">
    <Calendar size={16} />

    {chore.dueDate.slice(0, 10)}

    {chore.status !== 'Completed' &&
        chore.dueDate.slice(0, 10) < today && (
            <span className="priority-badge high">
                Overdue
            </span>
        )}
</div>

                            <div className="chore-footer">

                                <select
                                    aria-label={
                                        `Status of ${chore.title}`
                                    }
                                    value={chore.status}
                                    disabled={busy}
                                    onChange={e => {
                                        const status = e.target.value;

                                        mutate(base =>
                                            api.patch(
                                                `${base}/chores/${chore._id}`,
                                                { status }
                                            )
                                        );
                                    }}
                                >
                                    {statuses.map(status => (
                                        <option key={status}>
                                            {status}
                                        </option>
                                    ))}
                                </select>

                                <DeleteButton
                                    disabled={busy}
                                    onDelete={() =>
                                        mutate(base =>
                                            api.delete(
                                                `${base}/chores/${chore._id}`
                                            )
                                        )
                                    }
                                />

                            </div>

                        </section>
                    ))}

                </div>
            )}

        </div>
    );
}

export default Chores;