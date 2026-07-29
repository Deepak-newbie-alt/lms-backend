const mongoose=require("mongoose");

const User=require("./userModel");
const Course=require("./courseModel");

const attendanceSchema=new mongoose.Schema({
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
    date:{
        type:Date,
        default:Date.now
    },
    attendance:[
        {
            student:{
                type:mongoose.Schema.Types.ObjectId,
                ref:"User",
                required:[true,"Student is required"]
            },
            status:{
                type:String,
                enum:["present","absent"],
                default:"absent"
            }
        }
    ]
})

attendanceSchema.index(
    {
        course:1,
        date:1
    },
    {
        unique:true
    }
)

module.exports=mongoose.model("Attendance",attendanceSchema);