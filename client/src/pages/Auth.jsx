import { useState } from 'react';
import {
    House,
    Mail,
    LockKeyhole,
    UserRound,
    ArrowRight,
    Eye,
    EyeOff
} from 'lucide-react';

import api, {
    getErrorMessage
} from '../services/api';

function Auth({ onLogin }) {
    const [isRegister, setIsRegister] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: ''
    });

    const handleChange = e => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async e => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const endpoint = isRegister
                ? '/auth/register'
                : '/auth/login';

            const payload = isRegister
                ? form
                : {
                    email: form.email,
                    password: form.password
                };

            const { data } = await api.post(
                endpoint,
                payload
            );

            localStorage.setItem(
                'roomsync_token',
                data.token
            );

            onLogin(data.user);

        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-layout">

            <div className="auth-brand-panel">

                <div className="brand-logo">
                    <House size={30} />
                    <span>RoomSync</span>
                </div>

                <div className="auth-intro">
                    <h1>
                        Sharing a home,
                        <br />
                        made simpler.
                    </h1>

                    <p>
                        Manage shared expenses, household
                        chores and grocery lists together.
                    </p>

                    <div className="auth-decoration">
                        <House size={120} strokeWidth={1} />
                    </div>
                </div>

            </div>

            <div className="auth-form-panel">

                <div className="auth-form-container">

                    <h2>
                        {isRegister
                            ? 'Create your account'
                            : 'Welcome back'}
                    </h2>

                    <p className="muted">
                        {isRegister
                            ? 'Get started with your shared home.'
                            : 'Sign in to your RoomSync account.'}
                    </p>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        className="form-stack"
                    >

                        {isRegister && (
                            <div className="form-group">
                                <label>Full name</label>

                                <div className="input-icon">
                                    <UserRound size={18} />

                                    <input
                                        type="text"
                                        name="name"
                                        placeholder="Your full name"
                                        value={form.name}
                                        onChange={handleChange}
                                        required
                                        minLength={2}
                                        maxLength={80}
                                    />
                                </div>
                            </div>
                        )}

                        <div className="form-group">
                            <label>Email address</label>

                            <div className="input-icon">
                                <Mail size={18} />

                                <input
                                    type="email"
                                    name="email"
                                    placeholder="you@example.com"
                                    value={form.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Password</label>

                            <div className="input-icon">
                                <LockKeyhole size={18} />

                                <input
                                    type={
                                        showPassword
                                            ? 'text'
                                            : 'password'
                                    }
                                    name="password"
                                    placeholder="Enter your password"
                                    value={form.password}
                                    onChange={handleChange}
                                    required
                                    minLength={
                                        isRegister ? 8 : 1
                                    }
                                />

                                <button
                                    type="button"
                                    className="icon-button"
                                    aria-label={
                                        showPassword
                                            ? 'Hide password'
                                            : 'Show password'
                                    }
                                    onClick={() =>
                                        setShowPassword(
                                            !showPassword
                                        )
                                    }
                                >
                                    {showPassword
                                        ? <EyeOff size={18} />
                                        : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button
                            className="btn-primary full-width"
                            type="submit"
                            disabled={loading}
                        >
                            {loading
                                ? 'Please wait...'
                                : isRegister
                                    ? 'Create account'
                                    : 'Sign in'}

                            <ArrowRight size={18} />
                        </button>

                    </form>

                    <div className="auth-switch">
                        {isRegister
                            ? 'Already have an account?'
                            : "Don't have an account?"}

                        <button
                            className="text-button"
                            disabled={loading}
                            onClick={() => {
                                setIsRegister(!isRegister);
                                setError('');
                            }}
                        >
                            {isRegister
                                ? 'Sign in'
                                : 'Register'}
                        </button>
                    </div>

                </div>

            </div>

        </div>
    );
}

export default Auth;