import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({

    fullName : {
        type : String,
        required : [true , 'full name is required '],
        trim : true,
    },
    email : {
        type : String,
        required : [true , 'email is required '],
        trim : true,
        unique : true,
        lowercase : true,
    },
    contact : {
        type : String,
        required : [true , 'contact number is required '],
    },
    address : {
        type : String,
        required : [true , 'address is reuired'],
        trim : true,
    },
    admissionDate : {
        type : Date,
        required : [true , 'admission date is required'],
    },
   status: {
    type: String,
    enum: ['active', 'inactive', 'graduated', 'suspended'],
    default: 'active',
},
    course : {
        type : String,
        required : [true , 'course is required'],
    }
}, {
    timestamps : true,
});

export default mongoose.model('Student' , studentSchema);