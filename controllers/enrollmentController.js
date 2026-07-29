const { catchAsync } = require("../utils/catchAsync");

const Enrollment=require("../models/enrollmentModel");
const Course=require("../models/courseModel");
const { ApiResponse } = require("../utils/ApiResponse");
const { ApiError } = require("../utils/ApiError");
const { ApiFeatures } = require("../utils/ApiFeatures");


const enroll=catchAsync(async(req,res,next)=>{
    const {course}=req.body;

    const courseExists=await Course.findById(course);

    if(!courseExists){
        throw new ApiError(404,"Course not found");
    }

    const existingEnrollment=await Enrollment.findOne({
        student:req.user._id,
        course
    })

    if(existingEnrollment){
        throw new ApiError(409,"Already enrolled in this course");
    }

    const enrollment=await Enrollment.create({
        student:req.user._id,
        course
    });

    await enrollment.populate("student","name email");
    await enrollment.populate("course","courseName");

    return res.status(201).json(
        new ApiResponse(201,enrollment,"Student enrolled successfully")
    )
})

const myCourses=catchAsync(async(req,res,next)=>{
    const features=new ApiFeatures(
        Enrollment.find({student:req.user._id}),
        req.ValidatedData.query
    )
    .sort()
    .paginate()

    const enrolledCourses=await features.query.populate("course","courseName").populate("student", "name email");

    if(enrolledCourses.length===0){
        throw new ApiError(404,"Student is not enrolled in any course");
    }

    return res.status(200).json(
        new ApiResponse(200,enrolledCourses,"My courses")
    )
})

const enrolledStudents=catchAsync(async(req,res,next)=>{
    const courseId=req.params.id;

    const course=await Course.findById(courseId);
    if(!course){
        throw new ApiError(404,"Course not found");
    }

    if(!course.teacher.equals(req.user._id)){
        throw new ApiError(403,"You are not authorized to veiw this course");
    }

    const features=new ApiFeatures(
        Enrollment.find({course:courseId}),
        req.ValidatedData.query
    )
    .sort()
    .paginate()

    const students=await features.query.populate("student","name email").populate("course", "courseName");

    if(students.length===0){
        throw new ApiError(404,"Nobody enrolled in this course");
    }

    return res.status(200).json(
        new ApiResponse(200,students,"Students fetched successfully")
    )
})

module.exports={enroll,myCourses,enrolledStudents};