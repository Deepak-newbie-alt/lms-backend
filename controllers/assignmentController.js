const Assignment=require("../models/assignmentModel");
const Course=require("../models/courseModel");
const Enrollment=require("../models/enrollmentModel");
const Submission=require("../models/submissionModel");

const {catchAsync}=require("../utils/catchAsync");
const {ApiError}=require("../utils/ApiError");
const {ApiResponse}=require("../utils/ApiResponse");
const { ApiFeatures } = require("../utils/ApiFeatures");


//teacher's controller

const createAssignment=catchAsync(async(req,res,next)=>{
    const {title,description,course,dueDate,maxMarks}=req.ValidatedData.body;

    const courseExists=await Course.findById(course);

    if(!courseExists){
        throw new ApiError(404,'Course not found');
    }

    if(!courseExists.teacher.equals(req.user._id)){
        throw new ApiError(403,"This is not your course");
    }

    const assignment=await Assignment.create({
        title,
        description,
        course,
        teacher:req.user._id,
        dueDate,
        maxMarks
    })

    await assignment.populate("course", "courseName")
    await assignment.populate("teacher", "name")

    return res.status(201).json(
        new ApiResponse(201,assignment,"Assignment created successfully")
    )
})

const updateAssignment=catchAsync(async(req,res,next)=>{
    const assignmentId=req.params.id;

    const assignment=await Assignment.findById(assignmentId);

    if(!assignment){
        throw new ApiError(404,"Assignment not found");
    }

    if(!assignment.teacher.equals(req.user._id)){
        throw new ApiError(403,"Can't access this course");
    }

    const submissionExists=await Submission.exists({
        assignment:assignmentId
    })

    if(submissionExists){
        throw new ApiError(409,"Can't update assignment after submissions")
    }

    const updatedAssignment=await Assignment.findByIdAndUpdate(
        assignmentId,
        req.ValidatedData.body,
        {
            runValidators:true,
            new:true
        }
    )
    .populate("course", "courseName")
    .populate("teacher", "name")

    return res.status(200).json(
        new ApiResponse(200,updatedAssignment,"Assignment updated successfully")
    )
})

const deleteAssignment=catchAsync(async(req,res,next)=>{
    const assignmentId=req.params.id;

    const assignment=await Assignment.findById(assignmentId);

    if(!assignment){
        throw new ApiError(404,"Assignment not found");
    }

    if(!assignment.teacher.equals(req.user._id)){
        throw new ApiError(403,"Can't access this course")
    }

    const deleteAssignmet=await Assignment.findByIdAndDelete(assignmentId);

    return res.status(200).json(
        new ApiResponse(200,{},"Assignment deleted successfully")
    )
})

const assignmentDashboard=catchAsync(async(req,res,next)=>{
    const assignmentId=req.params.id;

    const assignment=await Assignment.findById(assignmentId);
    if(!assignment){
        throw new ApiError(404,"Assignment not found");
    }
    if(!assignment.teacher.equals(req.user._id)){
        throw new ApiError(403,"Unauthorized for this assignment");
    }

    const totalStudents=await Enrollment.countDocuments({
        course:assignment.course
    })

    const submitted=await Submission.countDocuments({
        assignment:assignmentId
    });

    const pending=totalStudents-submitted;

    const lateSubmissions=await Submission.countDocuments({
        assignment:assignmentId,
        isLate:true
    })

    const avgMarks=await Submission.aggregate([
        {
            $match:{
                assignment:assignment._id,
                marks:{$ne:null}
            }
        },{
            $group:{
                _id:null,
                avg:{
                    $avg:"$marks"
                }
            }
        }
    ])

    const stats={
        totalStudents,
        submitted,
        pending,
        lateSubmissions,
        avgMarks:avgMarks[0]?.avg || 0
    }

    return res.status(200).json(
        new ApiResponse(200,stats,"Assignment dashboard")
    )

})


//student's controllers

const viewAssignment=catchAsync(async(req,res,next)=>{
    const enrolledCourses=await Enrollment.find({
        student:req.user._id
    });

    if(!enrolledCourses.length){
        throw new ApiError(404,"Student is not enrolled in any course");
    }

    const courseIds=enrolledCourses.map(enrollment=> enrollment.course);

    const features=new ApiFeatures(
        Assignment.find({
        course:{
            $in:courseIds
        },
        isActive:true
    }).populate([{
        path:"course",
        select:"courseName"
    },
    {
        path:"teacher",
        select:"name"
    }
    ]),
    req.ValidatedData.query
    )
    .sort()
    .search("title")
    .paginate()

    const assignments=await features.query;

    if(!assignments.length){
        throw new ApiError(404,"No assignments found");
    }

    return res.status(200).json(
        new ApiResponse(200,assignments,"Assignment fetched successfully")
    )

})

const viewThisAssignment=catchAsync(async(req,res,next)=>{
    const assignmentId=req.params.id;

    const assignment=await Assignment.findById(assignmentId).populate("teacher","name");

    if(!assignment){
        throw new ApiError(404,"Assignment not found");
    }

    const enrolled=await Enrollment.findOne({
        course:assignment.course,
        student:req.user._id
    })

    if(!enrolled){
        throw new ApiError(403,"You are not enrolled in this course")
    }

    const submission=await Submission.findOne({
        assignment:assignmentId,
        student:req.user._id
    })

    if(!submission){
        const data={
            title:assignment.title,
            description:assignment.description,
            dueDate:assignment.dueDate,
            teacher:assignment.teacher.name,
            maxMarks:assignment.maxMarks,
            submitted:false
        }
        return res.status(200).json(
            new ApiResponse(200,data,"Data fetched successfully")
        )
    }
    const data={
            title:assignment.title,
            description:assignment.description,
            dueDate:assignment.dueDate,
            teacher:assignment.teacher.name,
            maxMarks:assignment.maxMarks,
            submitted:true,
            marks:submission.marks,
            feedback:submission.feedback,
            isLate:submission.isLate
    }

    return res.status(200).json(
        new ApiResponse(200,data,"Data fetched successfully")
    )
})
module.exports={createAssignment,updateAssignment,deleteAssignment,assignmentDashboard,viewAssignment,viewThisAssignment};