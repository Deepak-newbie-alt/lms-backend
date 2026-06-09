const mongoose=require("mongoose");

const branches=["CSE","ECE","ME","CE"];

const studentProfileSchema=new mongoose.Schema({
    studentId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:[true,"Student Id is required"],
        unique:true
    },
    registrationNumber:{
        type:String,
        required:[true,"Reg No. is required"],
        trim:true,
        uppercase:true,
        unique:true
    },
    semester:{
        type:Number,
        min:[1,"Please enter a valid semester"],
        max:[8,"Please enter a valid semester"],
        default:1
    },
    branch:{
        type:String,
        required:[true,"Branch is required"],
        enum:{
            values:branches,
            message:"Invalid branch"
        }
    },
    cgpa:{
        type:Number,
        default:0,
        min:[0,"Invalid grades"],
        max:[10,"Invalid grades"],
        set:value=> Number(value.toFixed(2))
    },
    status:{
        type:String,
        enum:{
            values:["active",
                "graduated",
                "suspended",
                "dropped"
            ],
            message:"Please enter a valid status"
        },
        default:"active"
    }
},{timestamps:true})

module.exports=mongoose.model("StudentProfile",studentProfileSchema);