import express from 'express';
import { protect } from '../middleware/auth.js';
import grade from '../models/grade.js'; 
import attendance from '../models/attendance.js';
import student from '../models/student.js';

const router = express.Router();

router.use(protect);

// @route GET /api/performance/grades/:studentId

router.get('/grades/:studentId', async(req , res) => {
    try {
        const grades = await grade.find({studentId : req.params.studentId}).sort('-createdAt');
        res.json(grades);
    } catch (error) {
        res.status(500).json({ message: 'error is coming from the server...' });
    }
})

// this is post grade api

router.post('/grades' , async(req , res) => {
    try {
        const newGrade = await grade.create(req.body);
        res.status(201).json(newGrade);
    } catch (error) {
        res.status(500).json({ message: 'error is coming from the server...' , error : error.message });
    }
})


//update grade api

router.put('/grade/:id' , async(req , res) => {
    try {
        const updateGrade = await grade.findByIdAndUpdate(req.params.id , req.body , { new : true});
        res.json(updateGrade);
    } catch (error) {
        res.status(500).json({ message: 'error is coming from the server...' , error : error.message });
    }
})


// delete grade api


router.delete('/grade/:id' , async(req , res) => {
    try {
        await grade.findByIdAndDelete(req.params.id);
        res.json({message : 'grade deleted ssuccessfully...'});
    }
    catch(error) {
        res.status(500).json({ message: 'error is coming from the server...' , error : error.message });
    }
})


// get Attendance by student id

router.get('/attendance/:studentId' , async(req , res) => {
    try {
        const attendanceRecords = await attendance.find({studentId : req.params.studentId});
        res.json(attendanceRecords);
    } catch (error) {
        res.status(500).json({ message: 'error is coming from the server...' , error : error.message });
    }
})


// post mark attendance 


router.post('attendance' , async(req , res) => {
    try {
        const newAttendance = await attendance.create(req.body);
        res.status(201).json(newAttendance);
    } catch (error) {
        res.status(500).json({ message: 'error is coming from the server...' , error : error.message });

    }
})

export default router;