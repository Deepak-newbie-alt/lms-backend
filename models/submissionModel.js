const mongoose=require("mongoose");

const Assignment=require("./assignmentModel");
const User=require("./userModel");

const submissionSchema=new mongoose.Schema({
    assignment:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Assignment",
        required:[true,"assignment id is required"]
    },
    student:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:[true,"Student id is required"]
    },
    submissionUrl:{
        type:String,
        required:[true,"File url is required"]
    },
    submittedAt:{
        type:Date,
        default:Date.now
    },
    marks:{
        type:Number,
        min:[0,"Marks can't be negative"]
    },
    feedback:{
        type:String
    },
    isLate:{
        type:Boolean,
        default:false
    }
},{timestamps:true})

submissionSchema.index(
    {
        assignment:1,
        student:1
    },
    {
        unique:true
    }
)

module.exports=mongoose.model("Submission",submissionSchema);