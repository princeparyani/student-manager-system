import express from 'express';
import jwt from 'jsonwebtoken';
import user from '../models/user.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Generate JWT token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });
};

// @route POST /api/auth/register
// @desc Register user
router.post('/register', async (req, res) => {
    try {
        //   Add 'phone' to destructuring
        const { fullName, email, password, role, country, state, phone } = req.body;

        // Check if user exists
        const existingUser = await user.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        //  Check if phone already exists (optional)
        // if (phone) {
        //     const existingPhone = await user.findOne({ phone });
        //     if (existingPhone) {
        //         return res.status(400).json({ message: 'Phone number already registered' });
        //     }
        // }

        // Create new user
        const newUser = await user.create({
            fullName,
            email,
            password,
            role: role || 'student',
            country: country || '',
            state: state || '',
            phone: phone || ''  //  Now phone is defined
        });

        res.status(201).json({
            _id: newUser._id,
            fullName: newUser.fullName,
            email: newUser.email,
            role: newUser.role,
            country: newUser.country,
            state: newUser.state,
            token: generateToken(newUser._id)
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route POST /api/auth/login
// @desc Login user
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const foundUser = await user.findOne({ email }).select('+password');
        if (!foundUser) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const isMatch = await foundUser.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        foundUser.lastLogin = new Date();
        await foundUser.save();

        res.json({
            _id: foundUser._id,
            fullName: foundUser.fullName,
            email: foundUser.email,
            role: foundUser.role,
            token: generateToken(foundUser._id)
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route GET /api/auth/profile
// @desc Get current user profile
router.get('/profile', protect, async (req, res) => {
    try {
        const currentUser = await user.findById(req.user.id);
        if (!currentUser) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(currentUser);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route PUT /api/auth/profile
// @desc Update user profile
router.put('/profile', protect, async (req, res) => {
    try {
        const { fullName, email, password, country, state } = req.body;

        const currentUser = await user.findById(req.user.id).select('+password');

        if (!currentUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if email is already taken by another user
        if (email && email !== currentUser.email) {
            const emailExist = await user.findOne({ email });
            if (emailExist) {
                return res.status(400).json({ message: 'Email already exists' });
            }
        }

        // Update fields
        currentUser.fullName = fullName || currentUser.fullName;
        currentUser.email = email || currentUser.email;
        currentUser.country = country || currentUser.country;
        currentUser.state = state || currentUser.state;

        // Update password only if provided and valid
        if (password && password.length >= 8) {
            currentUser.password = password;
        }

        const updatedUser = await currentUser.save();

        res.json({
            _id: updatedUser._id,
            fullName: updatedUser.fullName,
            email: updatedUser.email,
            role: updatedUser.role,
            country: updatedUser.country,
            state: updatedUser.state,
            token: generateToken(updatedUser._id)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

export default router;