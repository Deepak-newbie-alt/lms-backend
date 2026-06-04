const Course=require("../models/courseModel");

const { catchAsync } = require("../utils/catchAsync");
const { ApiResponse }=require("../utils/ApiResponse");
const { ApiError } = require("../utils/ApiError");
const { ApiFeatures } = require("../utils/ApiFeatures");

const createCourse=catchAsync(async(req,res,next)=>{
    const {courseName}=req.body;

    const course=await Course.create({
        courseName,
        teacher:req.user._id
    })

    const courseData=await Course.findById(course._id).populate("teacher","name email");

    return res.status(201).json(
        new ApiResponse(201,courseData,"Course created successfully")
    )
})

const getAllCourses=catchAsync(async(req,res,next)=>{

    const features=new ApiFeatures(
        Course.find(),
        req.ValidatedData.query
    )
    .search("courseName")
    .filter()
    .sort()
    .paginate()

    const courses=await features.query.populate("teacher","name email");

    return res.status(200).json(
        new ApiResponse(200,courses,"Courses fetched successfully")
    )
})

const getCourse=catchAsync(async(req,res,next)=>{
    const courseId=req.params.id;

    const course=await Course.findById(courseId).populate("teacher","name email");

    if(!course){
        throw new ApiError(404,"Course not found");
    }

    return res.status(200).json(
        new ApiResponse(200,course,"Course fetched successfully")
    )
})

module.exports={createCourse,getAllCourses,getCourse};