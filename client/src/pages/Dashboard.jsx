import { useEffect, useState } from 'react';

import {
    Wallet,
    ArrowLeftRight,
    ClipboardList,
    ShoppingBasket
} from 'lucide-react';

import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

import api, {
    formatCurrency,
    getErrorMessage
} from '../services/api';

const COLORS = [
    '#602C3E',
    '#A85C73',
    '#CB899D',
    '#EAD1D7',
    '#9B7D87',
    '#D6B4BF'
];

function Dashboard({ user, household, onNavigate }) {
    const [data, setData] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        let cancelled = false;

        const loadDashboard = async () => {
            try {
                const response = await api.get(
                    `/households/${household._id}/dashboard`
                );

                if (!cancelled) {
                    setData(response.data);
                }

            } catch (error) {
                if (!cancelled) {
                    setError(getErrorMessage(error));
                }
            }
        };

        loadDashboard();

        return () => {
            cancelled = true;
        };
    }, [household._id]);

    const memberName = id => {
        return household.members.find(
            member => member._id === id
        )?.name || 'Household member';
    };

    if (error) {
        return <div className="error-message">{error}</div>;
    }

    if (!data) {
        return <div className="loading-state">Loading dashboard...</div>;
    }
    const totalChores =
    data.completedChores + data.pendingChores;

const completionRate = totalChores
    ? Math.round(
        data.completedChores / totalChores * 100
    )
    : 0;

    const stats = [
        {
            label: 'Monthly expenses',
            value: formatCurrency(data.monthlyTotal),
            icon: Wallet,
            page: 'Expenses'
        },
        {
            label: data.myBalance < 0
                ? 'You owe'
                : data.myBalance > 0
                    ? 'You are owed'
                    : 'Your balance',
            value: formatCurrency(
                Math.abs(data.myBalance)
            ),
            icon: ArrowLeftRight,
            color: data.myBalance < 0
                ? 'negative'
                : 'positive',
            page: 'Settlements'
        },
        {
            label: 'Your pending chores',
            value: data.myPendingChores,
            icon: ClipboardList,
            page: 'Chores'
        },
        {
            label: 'Pending groceries',
            value: data.pendingGroceries,
            icon: ShoppingBasket,
            page: 'Groceries'
        }
    ];

    return (
        <div className="dashboard">

            <div className="dashboard-welcome">

                <h1>
                    Welcome home, {user.name.split(' ')[0]}!
                </h1>

                <p>
                    {household.name} · {data.totalMembers}
                    {' '}
                    {data.totalMembers === 1
                        ? 'member'
                        : 'members'}
                </p>

            </div>

            <div className="stats-grid">

                {stats.map(stat => {
                    const Icon = stat.icon;

                    return (
                        <button
                            key={stat.label}
                            className="stat-card"
                            onClick={() =>
                                onNavigate(stat.page)
                            }
                        >
                            <div className="stat-icon">
                                <Icon size={21} />
                            </div>

                            <p>{stat.label}</p>

                            <h2 className={stat.color || ''}>
                                {stat.value}
                            </h2>

                        </button>
                    );
                })}

            </div>
            <section className="panel">

    <div className="panel-heading">
        <h2>Household productivity</h2>
        <ClipboardList size={20} />
    </div>

    <div className="panel-heading">
        <h1>{completionRate}%</h1>

        <span className="muted">
            {data.completedChores} of {totalChores} chores completed
        </span>
    </div>

    <div className="progress-track">
        <div
            className="progress-fill"
            style={{ width: `${completionRate}%` }}
        />
    </div>

</section>

            <div className="dashboard-grid">

                <section className="panel">
                    <div className="panel-heading">
                        <h2>Spending breakdown</h2>
                        <span className="muted">This month</span>
                    </div>

                    {data.categoryData.length === 0 ? (
                        <div className="empty-state">
                            No expenses recorded this month.
                        </div>
                    ) : (
                        <>
                            <div className="chart-container">

                                <ResponsiveContainer
                                    width="100%"
                                    height={250}
                                >
                                    <PieChart>

                                        <Pie
                                            data={data.categoryData}
                                            dataKey="amount"
                                            nameKey="category"
                                            innerRadius={65}
                                            outerRadius={100}
                                            paddingAngle={3}
                                        >
                                            {data.categoryData.map(
                                                (item, index) => (
                                                    <Cell
                                                        key={item.category}
                                                        fill={
                                                            COLORS[
                                                                index % COLORS.length
                                                            ]
                                                        }
                                                    />
                                                )
                                            )}
                                        </Pie>

                                        <Tooltip
                                            formatter={value =>
                                                formatCurrency(value)
                                            }
                                        />

                                    </PieChart>
                                </ResponsiveContainer>

                            </div>

                            <div className="chart-legend">

                                {data.categoryData.map(
                                    (item, index) => (
                                        <div
                                            key={item.category}
                                            className="legend-row"
                                        >
                                            <span
                                                className="legend-dot"
                                                style={{
                                                    background:
                                                        COLORS[
                                                            index % COLORS.length
                                                        ]
                                                }}
                                            />

                                            <span>{item.category}</span>

                                            <strong>
                                                {formatCurrency(
                                                    item.amount
                                                )}
                                            </strong>
                                        </div>
                                    )
                                )}

                            </div>
                        </>
                    )}

                </section>

                <section className="panel">

                    <div className="panel-heading">

                        <h2>Upcoming chores</h2>

                        <button
                            className="text-button"
                            onClick={() => onNavigate('Chores')}
                        >
                            View all
                        </button>

                    </div>

                    {data.upcomingChores.length === 0 ? (
                        <div className="empty-state">
                            No pending chores. You're all caught up!
                        </div>
                    ) : (
                        data.upcomingChores.map(chore => (
                            <div
                                className="activity-row"
                                key={chore._id}
                            >

                                <div className="activity-icon">
                                    <ClipboardList size={19} />
                                </div>

                                <div className="activity-details">
                                    <strong>{chore.title}</strong>

                                    <small>
                                        {memberName(chore.assignedTo)}
                                        {' · '}
                                        {chore.dueDate.slice(0, 10)}
                                    </small>
                                </div>

                                <span className="status-badge">
                                    {chore.priority}
                                </span>

                            </div>
                        ))
                    )}

                </section>

            </div>

            <section className="panel">

                <div className="panel-heading">

                    <h2>Recent expenses</h2>

                    <button
                        className="text-button"
                        onClick={() => onNavigate('Expenses')}
                    >
                        View all
                    </button>

                </div>

                {data.recentExpenses.length === 0 ? (
                    <div className="empty-state">
                        No expenses recorded yet.
                    </div>
                ) : (
                    data.recentExpenses.map(expense => (
                        <div
                            className="activity-row"
                            key={expense._id}
                        >

                            <div className="activity-icon">
                                <Wallet size={19} />
                            </div>

                            <div className="activity-details">
                                <strong>{expense.title}</strong>

                                <small>
                                    {expense.category}
                                    {' · Paid by '}
                                    {memberName(expense.paidBy)}
                                </small>
                            </div>

                            <strong>
                                {formatCurrency(expense.amount)}
                            </strong>

                        </div>
                    ))
                )}

            </section>

        </div>
    );
}

export default Dashboard;