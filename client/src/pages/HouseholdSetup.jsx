import { useState } from 'react';
import {
    House,
    Plus,
    Users,
    ArrowLeft,
    LogOut
} from 'lucide-react';

import api, {
    getErrorMessage
} from '../services/api';

function HouseholdSetup({
    onCreated,
    onBack,
    onLogout
}) {
    const [mode, setMode] = useState('create');
    const [name, setName] = useState('');
    const [inviteCode, setInviteCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const { data } = mode === 'create'
                ? await api.post('/households', { name })
                : await api.post('/households/join', {
                    inviteCode
                });

            await onCreated(data._id);

        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="setup-page">

            <div className="setup-topbar">
                <div className="brand-logo pink">
                    <House size={27} />
                    RoomSync
                </div>

                {onBack ? (
                    <button
                        className="btn-secondary"
                        onClick={onBack}
                    >
                        <ArrowLeft size={16} />
                        Back
                    </button>
                ) : (
                    <button
                        className="btn-secondary"
                        onClick={onLogout}
                    >
                        <LogOut size={16} />
                        Logout
                    </button>
                )}
            </div>

            <div className="setup-card">

                <div className="setup-icon">
                    <House size={32} />
                </div>

                <h1>Find your household</h1>

                <p className="muted">
                    Create a new shared space or join
                    your roommates.
                </p>

                <div className="setup-tabs">

                    <button
                        className={
                            mode === 'create' ? 'active' : ''
                        }
                        onClick={() => {
                            setMode('create');
                            setError('');
                        }}
                    >
                        <Plus size={18} />
                        Create household
                    </button>

                    <button
                        className={
                            mode === 'join' ? 'active' : ''
                        }
                        onClick={() => {
                            setMode('join');
                            setError('');
                        }}
                    >
                        <Users size={18} />
                        Join household
                    </button>

                </div>

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                <form
                    className="form-stack"
                    onSubmit={handleSubmit}
                >

                    {mode === 'create' ? (
                        <div className="form-group">
                            <label>Household name</label>

                            <input
                                placeholder="e.g. Apartment 302"
                                value={name}
                                onChange={e =>
                                    setName(e.target.value)
                                }
                                maxLength={100}
                                required
                            />
                        </div>
                    ) : (
                        <div className="form-group">
                            <label>Invitation code</label>

                            <input
                                placeholder="Enter invitation code"
                                value={inviteCode}
                                onChange={e =>
                                    setInviteCode(
                                        e.target.value.toUpperCase()
                                    )
                                }
                                required
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        className="btn-primary full-width"
                        disabled={loading}
                    >
                        {loading
                            ? 'Please wait...'
                            : mode === 'create'
                                ? 'Create household'
                                : 'Join household'}
                    </button>

                </form>
            </div>
        </div>
    );
}

export default HouseholdSetup;