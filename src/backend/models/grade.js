import mongoose from "mongoose";
// import student from "./student";
// import { type } from "node:os";
// import { timestamp } from "rxjs";

const gradeSchema = new mongoose.Schema({
    studentId : {
        type : String,
        required : [true , 'student id is required'],
    },

    subject  : {
        type : String,
        required : [true , 'Subject is required'],
    },

    examType : {
        type : String,
        enum : ['midterm' , 'final' , 'quiz' , 'assignment'],
        required : [true , 'exam type is required'],
    },

    score : {
        type : Number,
        required : [true , 'score is required'],
    },

    maxScore : {
        type : Number,
        required : [true , 'max score is required'],
    },

    percentage : {
        type : Number,
    },

    grade : {
        type : String,
    },

    examDate : {
        type : Date,
        required : [true , 'exam date is required'],
    },

    remarks : {
        type : String,
    },
} , {timestamps : true});

export default mongoose.model('Grade' , gradeSchema);