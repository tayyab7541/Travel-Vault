import mongoose from "mongoose";
const chatSchema = new mongoose.Schema({
     user_email:{ //this makes surre that user can get only his/her images not images of all users 
        type:String,
        ref:"user_model",
        required:true,
    },
    user_prompt: {
        type: String, 
        required: true,
        trim: true
    },
    ai_response: {
        type: String,
        trim: true
    }
}, {timestamps: true});

export default mongoose.model("chat", chatSchema);
