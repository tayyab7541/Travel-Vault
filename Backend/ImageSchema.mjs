import mongoose from "mongoose";

const image_schema=new mongoose.Schema({
    user_email:{ //this makes surre that user can get only his/her images not images of all users 
        type:String,
        ref:"user_model",
        required:true,
    },
    image_url:{
        type:String,
        require:true
    },
    fileId:{
        type:String,
        required:true
    },
    trip_start_date:{
        type:Date,
        default:Date.now()
    },
    trip_end_date:{
        type:Date,
        default:Date.now()
    },
    trip_name:{
        type:String,
        trim:true,
        required:true
    },
    description:{
      type:String,
      trim:true,
      default:""
    }

});
export default mongoose.model("image_model",image_schema,"images");