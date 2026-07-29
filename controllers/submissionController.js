const Submission=require("../models/submissionModel");
const Assignment=require("../models/assignmentModel");
const Enrollment=require("../models/enrollmentModel");


const { catchAsync } = require("../utils/catchAsync");
const { ApiError } = require("../utils/ApiError");
const { ApiResponse } = require("../utils/ApiResponse");
const { populate } = require("../models/userModel");


//student's controller
const submitAssignment=catchAsync(async(req,res,next)=>{
    const assignmentId=req.params.id;
    const {submissionUrl}=req.ValidatedData.body;

    const assignment=await Assignment.findById(assignmentId);

    if(!assignment){
        throw new ApiError(404,"Assignment not found")
    }

    const enrollementData=await Enrollment.findOne({
        course:assignment.course,
        student:req.user._id
    })

    if(!enrollementData){
        throw new ApiError(403,"You are not enrolled in this course");
    }

    const alreadySubmitted=await Submission.findOne({
        assignment:assignmentId,
        student:req.user._id
    })

    if(alreadySubmitted){
        throw new ApiError(409,"Assignment is already submitted");
    }

    if(!assignment.isActive){
        throw new ApiError(400,"Assignment is no longer active")
    }

    const isLate=Date.now()>assignment.dueDate;

    const submission=await Submission.create({
        assignment:assignmentId,
        student:req.user._id,
        submissionUrl,
        isLate
    })

    await submission.populate("assignment","title");
    await submission.populate("student", "name");

    return res.status(201).json(
        new ApiResponse(201,submission,"Assignment submitted successfully")
    )
})

const viewSubmission=catchAsync(async(req,res,next)=>{
    const submissions=await Submission.find({
        student:req.user._id
    }).populate({
        path:"assignment",
        select:"title course teacher maxMarks",
        populate:[
                {
                    path:"course",
                    select:"courseName"
                },
                {
                    path:"teacher",
                    select:"name"
                }
        ]
    }).populate("student","name")

    if(!submissions.length){
        throw new ApiError(404,"No submission found");
    }

    const data=submissions.map((submission)=>({
        assignment:submission.assignment.title,
        course: submission.assignment.course.courseName,
        teacher: submission.assignment.teacher.name,
        marks: submission.marks,
        maxMarks: submission.assignment.maxMarks,
        feedback: submission.feedback,
        isLate: submission.isLate
    }))

    return res.status(200).json(
        new ApiResponse(200,data,"Submissions fetched successfully")
    )
})

//teacher's controller

const getAllSubmission=catchAsync(async(req,res,next)=>{
    const assignmentId=req.params.id;

    const assignment=await Assignment.findById(assignmentId);

    if(!assignment){
        throw new ApiError(404,"Assignment not found");
    }

    if(!assignment.teacher.equals(req.user._id)){
        throw new ApiError(403,"Unauthorized for this assignment");
    }

    const submissions=await Submission.find({
        assignment:assignmentId
    })
    .populate("assignment","title")
    .populate("student","name")


    if(!submissions.length){
        throw new ApiError(404,"Submission not found")
    }

    return res.status(200).json(
        new ApiResponse(200,submissions,"Submissions fetched successfully")
    )
})

const gradeSubmission=catchAsync(async(req,res,next)=>{
    const submissionId=req.params.id;
    const {marks,feedback}=req.ValidatedData.body;

    const submission=await Submission.findById(submissionId).populate("assignment","title teacher course");

    if(!submission){
        throw new ApiError(404,"Submission not found");
    }

    if(!submission.assignment.teacher.equals(req.user._id)){
        throw new ApiError(403,"Unauthorized,This is not your assignment");
    }

    if(marks>submission.assignment.maxMarks){
        throw new ApiError(400,"Marks exceeds the max marks")
    }

    submission.marks=marks;
    submission.feedback=feedback;

    await submission.save();

    await submission.populate("assignment.course", "courseName");
    await submission.populate("assignment.teacher", "name");
    await submission.populate("student", "name");

    return res.status(200).json(
        new ApiResponse(200,submission,"Assignment graded successfully")
    )
})

module.exports={submitAssignment,viewSubmission,getAllSubmission,gradeSubmission};