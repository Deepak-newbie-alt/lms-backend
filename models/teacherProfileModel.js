const mongoose=require("mongoose");


const departments=[
  "CSE",
  "IT",
  "EE",
  "ME",
  "CE",
  "BA",
  "ECO",
  "AF",
  "PSY",
  "SOC",
  "POL",
  "LAW",
  "EDU",
  "NUR",
  "PH"
];
const designations=[
  "HOD",
  "PR",
  "AP",
  "ASP",
  "LP",
  "TA",
  "RA",
  "DEAN",
  "COORD",
  "MENTOR",
  "INSTR",
  "TUTOR"
];


const teacherProfileSchema=new mongoose.Schema({
    teacherId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:[true,"Teacher Id is required"],
        unique:true
    },

    employeeId:{
        type:String,
        required:[true,"Employee Id is required"],
        trim:true,
        uppercase:true,
        unique:true
    },
    department:{
        type:String,
        enum:{
            values:departments,
            message:"Please enter a valid department"
        },
        required:true
    },
    designation:{
        type:String,
        enum:{
            values:designations,
            message:"Invaild designation"
        }
    },
    experienceYears:{
        type:Number,
        min:[0,"Invalid experience"],
        default:0
    },
    status:{
        type:String,
        enum:{
            values:["active",
                "retired",
                "resigned",
                "terminated"
            ],
            message:"Please enter a valid status"
        },
        default:"active"
    }
},{timestamps:true})

module.exports=mongoose.model("TeacherProfile",teacherProfileSchema);