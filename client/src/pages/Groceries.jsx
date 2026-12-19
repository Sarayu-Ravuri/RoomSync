import { useState } from 'react';

import {
    Plus,
    ShoppingBasket
} from 'lucide-react';

import api from '../services/api';
import useHouseholdData from '../hooks/useHouseholdData';
import DeleteButton from '../components/DeleteButton';

function Groceries({ household }) {
    const {
        data,
        loading,
        busy,
        error,
        mutate
    } = useHouseholdData(
        household._id,
        'groceries'
    );

    const groceries = data.groceries || [];

    const [itemName, setItemName] = useState('');
    const [quantity, setQuantity] = useState('');
    const [filter, setFilter] = useState('All');

    const purchased = groceries.filter(
        item => item.purchased
    ).length;

    const progress = groceries.length
        ? purchased / groceries.length * 100
        : 0;

    const memberName = id =>
        household.members.find(
            member => member._id === id
        )?.name || 'Household member';

    const handleSubmit = async e => {
        e.preventDefault();

        const success = await mutate(base =>
            api.post(`${base}/groceries`, {
                itemName,
                quantity
            })
        );

        if (success) {
            setItemName('');
            setQuantity('');
        }
    };

    const filtered = groceries.filter(item =>
        filter === 'All' ||
        (filter === 'Purchased'
            ? item.purchased
            : !item.purchased)
    );

    return (
        <div className="page-content">

            <div className="page-toolbar">
                <div>
                    <h1>Grocery list</h1>

                    <p className="muted">
                        Keep your shared shopping organized.
                    </p>
                </div>
            </div>

            <section className="panel">

                <div className="panel-heading">
                    <h2>Shopping progress</h2>

                    <span className="muted">
                        {purchased} of {groceries.length} purchased
                    </span>
                </div>

                <div className="progress-track">

                    <div
                        className="progress-fill"
                        style={{ width: `${progress}%` }}
                    />

                </div>

            </section>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <section className="panel">

                <div className="panel-heading">
                    <h2>Add an item</h2>
                </div>

                <form
                    className="grocery-form"
                    onSubmit={handleSubmit}
                >

                    <input
                        aria-label="Grocery item name"
                        placeholder="e.g. Milk"
                        value={itemName}
                        onChange={e =>
                            setItemName(e.target.value)
                        }
                        maxLength={100}
                        required
                    />

                    <input
                        aria-label="Quantity"
                        placeholder="e.g. 2 litres"
                        value={quantity}
                        onChange={e =>
                            setQuantity(e.target.value)
                        }
                        maxLength={50}
                        required
                    />

                    <button
                        className="btn-primary"
                        type="submit"
                        disabled={busy}
                    >
                        <Plus size={18} />
                        Add item
                    </button>

                </form>

            </section>

            <section className="panel">

                <div className="panel-heading">
                    <h2>Shopping list</h2>
                    <ShoppingBasket size={21} />
                </div>

                <div className="filter-tabs">

                    {['All', 'Pending', 'Purchased'].map(status => (
                        <button
                            key={status}
                            className={
                                filter === status
                                    ? 'active'
                                    : ''
                            }
                            onClick={() => setFilter(status)}
                        >
                            {status}
                        </button>
                    ))}

                </div>

                {loading ? (
                    <div className="loading-state">
                        Loading groceries...
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="empty-state">
                        No grocery items found.
                    </div>
                ) : (
                    filtered.map(item => (
                        <div
                            key={item._id}
                            className={
                                `grocery-row ${
                                    item.purchased
                                        ? 'purchased'
                                        : ''
                                }`
                            }
                        >

                            <input
                                type="checkbox"
                                className="grocery-checkbox"
                                checked={item.purchased}
                                aria-label={
                                    `Mark ${item.itemName} as ${
                                        item.purchased
                                            ? 'pending'
                                            : 'purchased'
                                    }`
                                }
                                disabled={busy}
                                onChange={e => {
                                    const isPurchased = e.target.checked;

                                    mutate(base =>
                                        api.patch(
                                            `${base}/groceries/${item._id}`,
                                            { purchased: isPurchased }

                                        )
                                    );
                                }}
                            />

                            <div className="activity-details">

                                <strong className="grocery-name">
                                    {item.itemName}
                                </strong>

                                <small>
                                    Added by{' '}
                                    {memberName(item.addedBy)}
                                </small>

                            </div>

                            <span className="status-badge">
                                {item.quantity}
                            </span>

                            <DeleteButton
                                disabled={busy}
                                onDelete={() =>
                                    mutate(base =>
                                        api.delete(
                                            `${base}/groceries/${item._id}`
                                        )
                                    )
                                }
                            />

                        </div>
                    ))
                )}

            </section>

        </div>
    );
}

export default Groceries;