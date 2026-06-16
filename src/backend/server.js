import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import performanceRouter from './routes/performance.js';
import countriesRoutes from './routes/countries.js';

import authRoutes from './routes/auth.js';
import studentRoutes from './routes/student.js';
import courseRoutes from './routes/course.js';
import otpRoutes from './routes/otp.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();

//  Direct MongoDB connection 
const MONGODB_URI = 'mongodb://localhost:27017/student_manager';
console.log('MONGODB_URI:', MONGODB_URI);

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
    .then(() => console.log(' MongoDB Connected: localhost'))
    .catch(err => console.error(' MongoDB Error:', err));

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/otp', otpRoutes);
app.use('/api/performance', performanceRouter);
app.use('/api/countries', countriesRoutes);

app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'Server running', timestamp: new Date() });
});

app.get('/api/test', (req, res) => {
    res.json({ message: 'Backend is working!' });
});

app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    res.status(500).json({ success: false, message: err.message || 'Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(` Server running on port ${PORT}`);
    console.log(` http://localhost:${PORT}`);
});