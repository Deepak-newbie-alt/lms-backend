const mongoose=require("mongoose");
const User=require("./userModel")

const courseSchema=new mongoose.Schema({
    courseName:{type:String,required:[true,"Course Name is required"]},

    teacher:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:[true,"Teacher is required for the course"],
        index:true
    }
},{timestamps:true})

module.exports=mongoose.model("Course",courseSchema);
