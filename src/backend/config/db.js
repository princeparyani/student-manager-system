import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const con = await mongoose.connect(process.env.MONGO_URI);
           console.log(`MongoDB connected : ${con.connection.host}`);
           console.log(`Database Name : ${con.connection.name}`);
    }
    catch(error) {
        console.error(`Error : ${error.message}`);
        process.exit(1);
    }
};

export default connectDB;