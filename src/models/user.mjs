import mongoose from "mongoose";

const user = new mongoose.Schema({
     First_name:{
        type:String,
        default:"",
        trim:true
    },
     Last_name:{
        type:String,
        default:"",
        trim:true,
        required:true,
    },
     Father_name:{
        type:String,
        default:"",
        trim:true,
        required:true,

    },
    phone_number:{
        type:String,
        required:true,
        trim:true,
        unique:true
    },
    gender: {
        type: String,
        enum: ["Male", "Female", "Other"],
        required: true
    },
    highest_qualifications:{
        type:String,
        required:true,
        trim:true,
    },
    email:{
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
    },
    password:{
        type:String,
        required:true,
        trim:true,
    }
});

export default mongoose.model("user_model",user,"User");