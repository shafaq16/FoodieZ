import mongoose from "mongoose";

let connectionPromise = null;

export const connectDB = async () => {
    if (!process.env.MONGO_URI) {
        console.error('DB connection failed: MONGO_URI is not set');
        return;
    }
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }
    if (!connectionPromise) {
        connectionPromise = mongoose.connect(process.env.MONGO_URI).then((conn) => {
            console.log('DB connected');
            return conn;
        }).catch((error) => {
            connectionPromise = null;
            console.error('DB connection failed:', error);
            throw error;
        });
    }
    return connectionPromise;
};
