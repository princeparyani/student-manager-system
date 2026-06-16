import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import Course from '../models/course.js';
import student from '../models/student.js';

const router = express.Router();
router.use(protect);


router.get('/stats', async (req, res) => {
    try {
        const courses = await Course.find().sort('name');
        const stats = await Promise.all(
            courses.map(async (course) => {
                const count = await student.countDocuments({ course: course.name });
                return {
                    _id: course._id,
                    name: course.name,
                    description: course.description,
                    duration: course.duration,
                    fee: course.fee,
                    enrolledCount: count
                };
            })
        );
        res.json(stats);
    } catch (error) {
        console.error('Stats error:', error.message);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// GET all courses
router.get('/', async (req, res) => {
    try {
        const courses = await Course.find().sort('name');
        res.json(courses);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// POST add course
router.post('/', authorize('admin', 'teacher', 'student'), async (req, res) => {
    try {
        const { name, description, duration, fee } = req.body;
        const existing = await Course.findOne({ name });
        if (existing) {
            return res.status(400).json({ message: 'Course already exists' });
        }
        const course = await Course.create({ name, description, duration, fee });
        res.status(201).json(course);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// GET single course
router.get('/:id', async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) return res.status(404).json({ message: 'Course not found' });
        res.json(course);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT update course
router.put('/:id', authorize('admin', 'teacher'), async (req, res) => {
    try {
        const course = await Course.findByIdAndUpdate(
            req.params.id, req.body, { new: true, runValidators: true }
        );
        if (!course) return res.status(404).json({ message: 'Course not found' });
        res.json(course);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE course
router.delete('/:id', authorize('admin', 'teacher', 'student'), async (req, res) => {
    try {
        const course = await Course.findByIdAndDelete(req.params.id);
        if (!course) return res.status(404).json({ message: 'Course not found' });
        res.json({ message: 'Course deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

export default router;