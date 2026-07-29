const Attendance=require("../models/attendanceModel");
const Course=require("../models/courseModel");
const Enrollment=require("../models/enrollmentModel");

const {catchAsync}=require("../utils/catchAsync");
const {ApiError}=require("../utils/ApiError");
const {ApiResponse}=require("../utils/ApiResponse");
const { default: mongoose } = require("mongoose");

//teacher's controller

const createAttendance=catchAsync(async(req,res,next)=>{
    const courseId=req.params.id;

    const course=await Course.findById(courseId);

    if(!course){
        throw new ApiError(404,"Course not found");
    }

    if(!course.teacher.equals(req.user._id)){
        throw new ApiError(403,"Forbidden, This is not your course");
    }

    const today=new Date();
    today.setHours(0,0,0,0);

    const existing=await Attendance.findOne({
        course:courseId,
        date:today
    })

    if(existing){
        throw new ApiError(409,"Attendance already created for today");
    }

    const enrolledStudents=await Enrollment.find({
        course:courseId
    })

    const attendanceList=enrolledStudents.map((student)=>({
        student:student.student,
        status:"absent"
    }));

    const attendance=await Attendance.create({
        course:courseId,
        teacher:req.user._id,
        date:today,
        attendance:attendanceList
    })
    
    await attendance.populate([
        {
            path:"attendance.student",
            select:"name"
        },
        {
            path:"course",
            select:"courseName"
        },
        {
            path:"teacher",
            select:"name"
        }
    ])

    return res.status(201).json(
        new ApiResponse(201,attendance,"Attendance session created successfully")
    )
})

const markAttendance=catchAsync(async(req,res,next)=>{
    const attendanceId=req.params.id;
    const {presentStudents}=req.ValidatedData.body;

    const attendanceDoc=await Attendance.findById(attendanceId);
    if(!attendanceDoc){
        throw new ApiError(404,"Attendance not found");
    }

    if(!attendanceDoc.teacher.equals(req.user._id)){
        throw new ApiError(403,"Forbidden, can't access another course attendance");
    }

    const presentSet=new Set(presentStudents);

    const validStudentsSet=new Set(attendanceDoc.attendance.map((a)=>a.student.toString()));

    for(const student of presentStudents){
        if(!validStudentsSet.has(student)){
            throw new ApiError(400,"Invalid student");
        }
    }

    attendanceDoc.attendance.forEach(record=>{
        record.status= presentSet.has(record.student.toString())
            ?"present"
            :"absent";
    })

    await attendanceDoc.save();

    await attendanceDoc.populate([
    { path: "course", select: "courseName" },
    { path: "teacher", select: "name" },
    { path: "attendance.student", select: "name" },
    ]);

    return res.status(200).json(
        new ApiResponse(200,attendanceDoc,"Attendance marked successfully")
    )
})

const attendanceHistory=catchAsync(async(req,res,next)=>{
    const courseId=req.params.id;

    const course=await Course.findById(courseId);
    if(!course){
        throw new ApiError(404,"Course not found");
    }

    if(!course.teacher.equals(req.user._id)){
        throw new ApiError(403,"Forbidden, This is not your course")
    }

    const attendanceData=await Attendance.aggregate([
        {
            $match:{
                course:new mongoose.Types.ObjectId(courseId)
            }
        },
        {
            $unwind:"$attendance"
        },
        {
            $group:{
                _id:"$date",
                totalStudents:{
                    $sum:1
                },
                present:{
                    $sum:{
                        $cond:[
                            {$eq:["$attendance.status","present"]},
                            1,
                            0
                        ]
                    }
                },
                absent:{
                    $sum:{
                        $cond:[
                            {$eq:["$attendance.status","absent"]},
                            1,
                            0
                        ]
                    }
                }
            }
        },
        {
            $sort:{
                _id:-1
            }
        },
        {
            $project:{
                _id:0,
                date:"$_id",
                totalStudents:1,
                present:1,
                absent:1
            }
        }
    ])

    return res.status(200).json(
        new ApiResponse(200,attendanceData,"Attendance history fetched successfully")
    )
})

//student's controller

const myAttendance=catchAsync(async(req,res,next)=>{
    const enrollmets= await Enrollment.find({
        student: req.user._id
    })

    if(enrollmets.length===0){
        return res.status(200).json(
            ApiResponse(200,[],"Not enrolled in any course")
        );
    }
    const attendance= await Attendance.aggregate([
        {
            $unwind:"$attendance"
        },
        {
            $match:{
                "attendance.student":req.user._id
            }
        },
        {
            $group:{
                _id:"$course",
                present:{
                    $sum:{
                        $cond:[
                            {$eq:["$attendance.status","present"]},
                            1,
                            0
                        ]
                    }
                },
                absent:{
                    $sum:{
                        $cond:[
                            {$eq:["$attendance.status","absent"]},
                            1,
                            0
                        ]
                    }
                },
                total:{
                    $sum:1
                }
            }
        },
        {
            $lookup:{
                from:"courses",
                localField:"_id",
                foreignField:"_id",
                as:"course"
            }
        },
        {
            $unwind:"$course"
        },
        {
            $project:{
                _id:0,
                course:"$course.courseName",
                present:1,
                absent:1,
                total:1,
                percentage:{
                    $round:[{
                    $multiply:[
                        {$divide:["$present","$total"]},
                        100
                            ]
                },
                2
                ]
                }
            }
        }
    ])

    return res.status(200).json(
        new ApiResponse(200,attendance,"My attendance")
    )
})

const myAttendanceHistory=catchAsync(async(req,res,next)=>{
    const courseId=req.params.id;

    const course=await Course.findById(courseId);

    if(!course){
        throw new ApiError(404,"Course not found");
    }

    const isEnrolled=await Enrollment.findOne({
        course:courseId,
        student:req.user._id
    })

    if(!isEnrolled){
        throw new ApiError(403,"Student is not enrolled in this course");
    }

    const attendanceData=await Attendance.aggregate([
        {
            $match:{
                course:new mongoose.Types.ObjectId(courseId)
            }
        },
        {
            $unwind:"$attendance"
        },
        {
            $match:{
                "attendance.student":req.user._id
            }
        },
        {
            $project:{
                _id:0,
                date:1,
                status:"$attendance.status"
            }
        },
        {
            $sort:{
                date:-1
            }
        }
    ])

    return res.status(200).json(
        new ApiResponse(200,attendanceData,"Attendance data fetched successfully")
    )
})

module.exports={createAttendance,markAttendance,attendanceHistory,myAttendance,myAttendanceHistory};