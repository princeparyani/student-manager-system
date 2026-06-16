import express from 'express';
import { authorize, protect } from '../middleware/auth.js';
import student from '../models/student.js';  


const router = express.Router();

// Protect all routes
router.use(protect);

// @route GET /api/students
// @desc Get all students (admin & teacher)
router.get('/', authorize('admin', 'teacher' , 'student'), async (req, res) => {
    try {
        const students = await student.find().sort('-createdAt');
        res.json(students);
    } catch (error) {

        if(error.code === 11000) {
            return res.status(400).json({ message: 'Student already exists' });
        }
        res.status(500).json({ message: 'Server error' });
    }
});

// @route POST /api/students
// @desc Create student (admin & teacher)
router.post('/', authorize('admin', 'teacher' , 'student'), async (req, res) => {
    try {
        const newStudent = await student.create(req.body);  
        res.status(201).json(newStudent);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route GET /api/students/:id
// @desc Get single student


// search students by name or email

router.get('/search' , authorize('admin' , 'teacher' , 'student') , async(req , res) => {
    try {
        const { term , filter } = req.query;

        let query = {};


        if(term) {
            switch(filter) {
                case 'name' :
                   query = { fullName : { $regex : term , $options : 'i' } };
                   break;

                   case 'email' :
                    query = { email : {$regex : term , $options : 'i'} };
                    break;

                    case 'course' :
                        query = { course : {$regex : term , $options : 'i'} };
                        break;

                    default :
                    query = { $or : [
                        { fullName : { $regex : term , $options : 'i' } },
                        { email : {$regex : term , $options : 'i'} },
                        { course : {$regex : term , $options : 'i'} }
                    ]
                };
            }
        }
        const students = await student.find(query).sort('createdAt');
        res.json(students);
    }
    catch(error) {

        console.error(error);
        res.status(500).json({ message: 'Server error' });

    }
})


router.get('/:id', authorize('admin', 'teacher', 'student' , 'user'), async (req, res) => {
    try {
        const foundStudent = await student.findById(req.params.id);  
        if (!foundStudent) {
            return res.status(404).json({ message: 'Student not found' });
        }
        res.json(foundStudent);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route PUT /api/students/:id
// @desc Update student
router.put('/:id', authorize('admin', 'teacher', 'student' , 'user'), async (req, res) => {
    try {
        const updatedStudent = await student.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!updatedStudent) {
            return res.status(404).json({ message: 'Student not found' });
        }
        res.json(updatedStudent);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route DELETE /api/students/:id
// @desc Delete student (admin only)
router.delete('/:id', authorize('admin'), async (req, res) => {
    try {
        const deletedStudent = await student.findByIdAndDelete(req.params.id);
        if (!deletedStudent) {
            return res.status(404).json({ message: 'Student not found' });
        }
        res.json({ message: 'Student deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});


export default router;