import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: [true, 'full name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'email is required'],
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: [true, 'password is required'],
        minlength: [8, 'password must be at least 8 characters'],
        select: false,
    },
    phone: {
        type: String,
        default: '',
    },
    country: {
        type: String,
        default: '',
        required: [true, 'country is required'],
    },
    state: {
        type: String,
        default: '',
        required: [true, 'state is required']
    },
    role: {
        type: String,
        enum: ['admin', 'teacher', 'student', 'user'],
        default: 'student'
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    lastLogin: Date,
    isActive: {
        type: Boolean,
        default: true,
    }
}, {
    timestamps: true
});


userSchema.pre('save', async function (next) {
    // Check if password is modified
    if (!this.isModified('password')) {
        return next();
    }

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (err) {
        next(err);
    }
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Remove password when sending response
userSchema.set('toJSON', {
    transform: (doc, ret) => {
        delete ret.password;
        delete ret.__v;
        return ret;
    }
});

export default mongoose.model('User', userSchema);