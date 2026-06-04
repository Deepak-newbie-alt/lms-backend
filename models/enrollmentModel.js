const mongoose=require("mongoose");
const User=require("./userModel");
const Course=require("./courseModel");

const enrollmentSchema=new mongoose.Schema({

    student:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:[true,"Student Id is required"]
    },
    course:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Course",
        required:[true,"Course id is required"]
    }
},{timestamps:true})

enrollmentSchema.index(
    {
        student:1,
        course:1
    },
    {
        unique:true
    }
)

module.exports=mongoose.model("Enrollment",enrollmentSchema);