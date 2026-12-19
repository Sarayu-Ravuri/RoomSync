import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ||
        'http://localhost:5000/api',

    timeout: 15000,

    headers: {
        'Content-Type': 'application/json'
    }
});

api.interceptors.request.use(config => {
    const token = localStorage.getItem('roomsync_token');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

api.interceptors.response.use(
    response => response,
    error => {
        if (
            error.response?.status === 401 &&
            localStorage.getItem('roomsync_token')
        ) {
            localStorage.removeItem('roomsync_token');

            window.dispatchEvent(
                new Event('session-expired')
            );
        }

        return Promise.reject(error);
    }
);

export const getErrorMessage = error => {
    return error.response?.data?.message ||
        (error.code === 'ECONNABORTED'
            ? 'Request timed out. Please try again.'
            : 'Something went wrong. Please try again.');
};

export const formatCurrency = amount => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount / 100);
};

export default api;