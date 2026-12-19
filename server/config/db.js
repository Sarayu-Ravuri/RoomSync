import mongoose from 'mongoose';

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(
            process.env.MONGO_URI,
            {
                maxPoolSize: 10,
                serverSelectionTimeoutMS: 10000
            }
        );

        console.log(
            `MongoDB Connected: ${conn.connection.host}`
        );

        mongoose.connection.on('disconnected', () => {
            console.warn('MongoDB disconnected');
        });

        mongoose.connection.on('error', (error) => {
            console.error('MongoDB connection error:', error.message);
        });

    } catch (error) {
        console.error(
            `Database connection failed: ${error.message}`
        );

        process.exit(1);
    }
};

export default connectDB;