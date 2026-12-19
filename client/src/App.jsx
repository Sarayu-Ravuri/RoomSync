import { useState, useEffect } from 'react';
import { Copy, Users, ShieldCheck } from 'lucide-react';

import Auth from './pages/Auth';
import HouseholdSetup from './pages/HouseholdSetup';
import Dashboard from './pages/Dashboard';
import Sidebar from './components/Sidebar';
import Expenses from './pages/Expenses';
import Settlements from './pages/Settlements';
import Chores from './pages/Chores';
import Groceries from './pages/Groceries';

import api, {
    getErrorMessage
} from './services/api';

import './App.css';

function Members({ household }) {
    const [message, setMessage] = useState('');

    const copyCode = async () => {
        try {
            await navigator.clipboard.writeText(
                household.inviteCode
            );

            setMessage('Invitation code copied!');
        } catch {
            setMessage('Please copy the code manually.');
        }
    };

    return (
        <div className="page-content">

            <section className="panel">

                <h2>Invite your roommates</h2>

                <p className="muted">
                    Share this invitation code with people
                    you want to join your household.
                </p>

                <div className="invite-code-container">

                    <strong className="invite-code">
                        {household.inviteCode}
                    </strong>

                    <button
                        className="btn-primary"
                        onClick={copyCode}
                    >
                        <Copy size={17} />
                        Copy code
                    </button>

                </div>

                {message && (
                    <p role="status" className="muted">
                        {message}
                    </p>
                )}

            </section>

            <section className="panel">

                <div className="panel-heading">
                    <h2>Household members</h2>
                    <Users size={20} />
                </div>

                {household.members.map(member => (
                    <div
                        className="activity-row"
                        key={member._id}
                    >

                        <div className="avatar">
                            {member.name[0].toUpperCase()}
                        </div>

                        <div className="activity-details">
                            <strong>{member.name}</strong>
                            <small>{member.email}</small>
                        </div>

                        {household.adminId === member._id ? (
                            <span className="status-badge">
                                <ShieldCheck size={14} />
                                Admin
                            </span>
                        ) : (
                            <span className="muted">
                                Member
                            </span>
                        )}

                    </div>
                ))}

            </section>

        </div>
    );
}

function App() {
    const [user, setUser] = useState(null);
    const [households, setHouseholds] = useState([]);
    const [householdId, setHouseholdId] = useState('');
    const [activePage, setActivePage] = useState('Overview');

    const [authLoading, setAuthLoading] = useState(true);
    const [householdLoading, setHouseholdLoading] = useState(false);
    const [showSetup, setShowSetup] = useState(false);
    const [error, setError] = useState('');

    const logout = () => {
        localStorage.removeItem('roomsync_token');

        setUser(null);
        setHouseholds([]);
        setHouseholdId('');
        setActivePage('Overview');
        setShowSetup(false);
        setError('');
    };

    // Restore the logged-in session
    useEffect(() => {
        const restoreSession = async () => {
            const token = localStorage.getItem(
                'roomsync_token'
            );

            if (!token) {
                setAuthLoading(false);
                return;
            }

            try {
                const { data } = await api.get('/auth/me');
                setUser(data);

            } catch (error) {
                if (error.response?.status !== 401) {
                    setError(getErrorMessage(error));
                }
            } finally {
                setAuthLoading(false);
            }
        };

        const handleExpiredSession = () => {
            logout();
        };

        window.addEventListener(
            'session-expired',
            handleExpiredSession
        );

        restoreSession();

        return () => {
            window.removeEventListener(
                'session-expired',
                handleExpiredSession
            );
        };
    }, []);

    // Retrieve the user's households
    useEffect(() => {
        if (!user) return;

        let cancelled = false;
        setHouseholdLoading(true);
        setError('');

        const loadHouseholds = async () => {
            try {
                const { data } = await api.get('/households');

                if (!cancelled) {
                    setHouseholds(data);

                    setHouseholdId(current =>
                        data.some(item => item._id === current)
                            ? current
                            : data[0]?._id || ''
                    );
                }

            } catch (error) {
                if (!cancelled) {
                    setError(getErrorMessage(error));
                }
            } finally {
                if (!cancelled) {
                    setHouseholdLoading(false);
                }
            }
        };

        loadHouseholds();

        return () => {
            cancelled = true;
        };
    }, [user]);

    const handleLogin = userData => {
        setHouseholdLoading(true);
        setError('');
        setUser(userData);
    };

    const handleHouseholdCreated = async id => {
        const { data } = await api.get('/households');

        setHouseholds(data);
        setHouseholdId(id);
        setShowSetup(false);
        setActivePage('Overview');
    };

    const household = households.find(
        item => item._id === householdId
    );

    if (authLoading || (user && householdLoading)) {
        return (
            <div className="screen-loading">
                <div className="spinner" />
                <p>Loading RoomSync...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="screen-loading">
                <div className="error-message">
                    {error}
                </div>

                <button
                    className="btn-primary"
                    onClick={() => window.location.reload()}
                >
                    Try again
                </button>

                <button
                    className="text-button"
                    onClick={logout}
                >
                    Sign out
                </button>
            </div>
        );
    }

    if (!user) {
        return <Auth onLogin={handleLogin} />;
    }

    if (!household || showSetup) {
        return (
            <HouseholdSetup
                onCreated={handleHouseholdCreated}
                onLogout={logout}
                onBack={
                    household
                        ? () => setShowSetup(false)
                        : undefined
                }
            />
        );
    }

    const renderPage = () => {
    switch (activePage) {
        case 'Overview':
            return (
                <Dashboard
                    key={household._id}
                    user={user}
                    household={household}
                    onNavigate={setActivePage}
                />
            );

        case 'Expenses':
            return (
                <Expenses
                    key={household._id}
                    user={user}
                    household={household}
                />
            );

        case 'Settlements':
            return (
                <Settlements
                    key={household._id}
                    user={user}
                    household={household}
                />
            );

        case 'Chores':
            return (
                <Chores
                    key={household._id}
                    user={user}
                    household={household}
                />
            );

        case 'Groceries':
            return (
                <Groceries
                    key={household._id}
                    household={household}
                />
            );

        case 'Members':
            return (
                <Members
                    key={household._id}
                    household={household}
                />
            );

        default:
            return (
                <Dashboard
                    key={household._id}
                    user={user}
                    household={household}
                    onNavigate={setActivePage}
                />
            );
    }
};

    return (
        <div className="app-layout">

            <Sidebar
                user={user}
                household={household}
                households={households}
                activePage={activePage}
                onNavigate={page => setActivePage(page)}
                onSelectHousehold={id => {
                    setHouseholdId(id);
                    setActivePage('Overview');
                }}
                onAddHousehold={() => setShowSetup(true)}
                onLogout={logout}
            />

            <main className="main-content">

                <header className="main-header">

                    <div>
                        <span className="muted">
                            {household.name}
                        </span>

                        <h2>
                            {activePage === 'Overview'
                                ? 'Dashboard'
                                : activePage}
                        </h2>
                    </div>

                    <div className="header-avatar">
                        {user.name[0].toUpperCase()}
                    </div>

                </header>

                {renderPage()}

            </main>

        </div>
    );
}

export default App;