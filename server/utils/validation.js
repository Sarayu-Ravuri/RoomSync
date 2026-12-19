import mongoose from 'mongoose';

export const fail = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
};

export const validText = (value, maxLength = 100) => {
    return typeof value === 'string' &&
        value.trim().length > 0 &&
        value.trim().length <= maxLength;
};

export const validId = (id) => {
    return typeof id === 'string' &&
        mongoose.isValidObjectId(id);
};

export const isMember = (household, userId) => {
    return validId(userId) &&
        household.members.some(
            member => String(member) === userId
        );
};

export const validDate = (value) => {
    if (
        typeof value !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    const date = new Date(value);

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
};

export const asyncHandler = (handler) => {
    return (req, res, next) => {
        Promise.resolve()
            .then(() => handler(req, res, next))
            .catch(next);
    };
};