const mongoose=require("mongoose");

const User=require("./userModel");
const Course=require("./courseModel");

const assignmentSchema=new mongoose.Schema({
    title:{
        type:String,
        trim:true,
        required:[true,"Title is required"]
    },
    description:{
        type:String
    },
    course:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Course",
        required:[true,"Course Id is required"]
    },
    teacher:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:[true,"Teacher id is required"]
    },
    dueDate:{
        type:Date,
        required:true
    },
    maxMarks:{
        type:Number,
        min:[0,"Invalid marks"],
        required:[true,"Maximum marks are required"]
    },
    isActive:{
        type:Boolean,
        default:true
    }
},{timestamps:true})

module.exports=mongoose.model("Assignment",assignmentSchema);