const redisClient=require("../config/redisClient");

const User=require("../models/userModel");
const Enrollment=require("../models/enrollmentModel");
const StudentProfile=require("../models/studentProfileModel");
const TeacherProfile=require("../models/teacherProfileModel");
const Course=require("../models/courseModel");

const { catchAsync } = require("../utils/catchAsync");

const {ApiResponse}=require("../utils/ApiResponse");
const {ApiError}=require("../utils/ApiError");

const bcrypt=require("bcrypt");
const { getNextSequence } = require("../utils/getNextSequence");
const mongoose= require("mongoose");

const createTeacher=catchAsync(async(req,res,next)=>{
    const {name,age,sex}=req.ValidatedData.body;
    const username = name.toLowerCase().replace(/\s+/g, "");
    const defaultEmail = `${username}${Date.now()}@university.in`;
    const defaultPassword="teacher123@";

    const hashedPassword=await bcrypt.hash(defaultPassword,10);
    const teacher=await User.create({
        name,
        age,
        sex,
        email:defaultEmail,
        password:hashedPassword,
        role:"teacher"
    })
    const data=await User.findById(teacher._id).select("-password -accessToken -refreshToken");

    return res.status(201).json(
        new ApiResponse(201,data,"Teacher created successfully")
    )
})

const createAdmin=catchAsync(async(req,res,next)=>{
    const {name,age,sex}=req.ValidatedData.body;
    const username = name.toLowerCase().replace(/\s+/g, "");
    const defaultEmail = `${username}${Date.now()}@university.in`;
    const defaultPassword="admin123@";

    const hashedPassword=await bcrypt.hash(defaultPassword,10);

    const admin=await User.create({
        name,
        age,
        sex,
        email:defaultEmail,
        password:hashedPassword,
        role:"admin"
    })

    const data=admin;

    return res.status(201).json(
        new ApiResponse(201,data,"Admin created successfully")
    )
})
const resetPassword=catchAsync(async(req,res,next)=>{
    const userId=req.params.id;
    const user=await User.findById(userId);
    if(!user){
        throw new ApiError(404,"User not found")
    }

    const defaultPassword=`${user.role}123@`;
    const hashedPassword=await bcrypt.hash(defaultPassword,10);

    user.password=hashedPassword;
    await user.save();

    return res.status(200).json(
        new ApiResponse(200,{},"Password reset successfully")
    )
})
const createStudentProfile=catchAsync(async(req,res,next)=>{
    const userId=req.params.id;

    const user=await User.findById(userId);

    if(!user){
        throw new ApiError(404,"User not found")
    }
    if(user.role !=="student"){
        throw new ApiError(403,"Forbidden, Only students can have student profile");
    }

    const existingProfile=await StudentProfile.findOne({
        studentId:userId
    });

    if(existingProfile){
        throw new ApiError(409,"Student profile already exists");
    }
    const {semester,branch,cgpa}=req.ValidatedData.body;

    const seqNo=await getNextSequence("student");

    const registrationNumber=`STU-${branch}-${String(seqNo).padStart(4,"0")}`

    const studentProfile=await StudentProfile.create({
        studentId:userId,
        registrationNumber,
        semester,
        branch,
        cgpa
    })

    const data=await StudentProfile.findById(studentProfile._id).populate("studentId","name age sex email");

    return res.status(201).json(
        new ApiResponse(201,data,"Student profile created successfully")
    )
})
const createTeacherProfile=catchAsync(async(req,res,next)=>{
    const userId=req.params.id;

    const user=await User.findById(userId);
    if(!user){
        throw new ApiError(404,"User not found");
    }
    if(user.role !=="teacher"){
        throw new ApiError(403,"Only teachers can have teacher profile");
    }

    const existingProfile=await TeacherProfile.findOne({
        teacherId:userId
    });
    if(existingProfile){
        throw new ApiError(409,"Profile already exists");
    }

    const {department,designation,experienceYears}=req.ValidatedData.body;

    const seqNo=await getNextSequence("teacher");
    const employeeId=`${designation}-${department}-${String(seqNo).padStart(4,"0")}`;

    const teacherProfile=await TeacherProfile.create({
        teacherId:userId,
        employeeId,
        department,
        designation,
        experienceYears
    })

    const data=await TeacherProfile.findById(teacherProfile._id).populate("teacherId","name age sex email");

    return res.status(201).json(
        new ApiResponse(201,data,"Teacher profile created successfully")
    )
})
const viewStudentProfile=catchAsync(async(req,res,next)=>{
    const userId=req.params.id;

    const studentProfile=await StudentProfile.findOne({
        studentId:userId
    })
    .populate("studentId","name age sex email");

    if(!studentProfile){
        throw new ApiError(404,"Student not found");
    }

    return res.status(200).json(
        new ApiResponse(200,studentProfile,"Fetched student profile successfully")
    )
})
const viewTeacherProfile=catchAsync(async(req,res,next)=>{
    const userId=req.params.id;

    const teacherProfile=await TeacherProfile.findOne({
        teacherId:userId
    })
    .populate("teacherId","name age sex email")

    if(!teacherProfile){
        throw new ApiError(404,"Teacher profile doesn't exist");
    }

    return res.status(200).json(
        new ApiResponse(200,teacherProfile,"Fetched teacher profile successfully")
    )
})
const editStudentProfile=catchAsync(async(req,res,next)=>{
    const userId=req.params.id;

    const studentProfile=await StudentProfile.findOneAndUpdate(
        {studentId:userId},
        req.ValidatedData.body,
        {
            new:true,
            runValidators:true
        }
    )
    .populate("studentId","name age sex email");

    if(!studentProfile){
        throw new ApiError(404,"Profile not found");
    }

    return res.status(200).json(
        new ApiResponse(200,studentProfile,"Profile updated successfully")
    )
})
const editTeacherProfile=catchAsync(async(req,res,next)=>{
    const userId=req.params.id;

    const teacherProfile=await TeacherProfile.findOneAndUpdate(
        {teacherId:userId},
        req.ValidatedData.body,
        {
            new:true,
            runValidators:true
        }
    )
    .populate("teacherId","name age sex email")

    if(!teacherProfile){
        throw new ApiError(404,"Profile not found");
    }

    return res.status(200).json(
        new ApiResponse(200,teacherProfile,"Profile updated successfully")
    )
})

const deleteUser=catchAsync(async(req,res,next)=>{
    const userId=req.params.id;

    const session=await mongoose.startSession();

    try {
        
        session.startTransaction();
        const user=await User.findById(userId).session(session);
        if(!user){
            throw new ApiError(404,'User not found');
        }
    
        if(user.role==="student"){
            await Promise.all([
                StudentProfile.deleteOne(
                    {studentId:userId},
                    {session}
                ),

                Enrollment.deleteMany(
                    {student:userId},
                    {session}
                )
            ])
        }else if(user.role==="teacher"){
            await TeacherProfile.findOneAndDelete(
                {teacherId:userId},
                {session}
            )
        }
        
        const deletedUser=await User.findByIdAndDelete(userId).session(session);
        await session.commitTransaction();
    return res.status(200).json(
        new ApiResponse(200,deletedUser,"User deleted successfully")
    )
    
    } catch (error) {
        await session.abortTransaction();
        throw error;
    }finally{
        await session.endSession();
    }
})

const getDashboard=catchAsync(async(req,res,next)=>{
    console.log("Dashboard hit!!!")

    const cachedData=await redisClient.get("analytics:dashboard");

    if(cachedData){
        const results=JSON.parse(cachedData);

        return res.status(200).json(
            new ApiResponse(200,results,"Fetched from redis DB")
        )
    }

    const [totalStudents,
            totalTeachers,
            totalCourses,
            avgCGPAbyBranch
    ]=await Promise.all([
        User.countDocuments({role:"student"}),
        User.countDocuments({role:"teacher"}),
        Course.countDocuments(),
        StudentProfile.aggregate([
            {
                $group:{
                    _id:"$branch",
                    avgCGPA:{
                        $avg:"$cgpa"
                    }
                }
            }
        ])
    ])

    const data={
        totalStudents,
        totalTeachers,
        totalCourses,
        avgCGPAbyBranch
    }
    await redisClient.set("analytics:dashboard",JSON.stringify(data),{
        EX:90
    })

    return res.status(200).json(
        new ApiResponse(200,data,"Dashboard fetched successfully")
    )
})
const getStudentsPerBranch=catchAsync(async(req,res,next)=>{

    const cachedData=await redisClient.get("analytics:students_per_branch");

    if(cachedData){
        const results=JSON.parse(cachedData);
        return res.status(200).json(
            new ApiResponse(200,results,"Fetched from redis DB")
        )
    }
    const studentsPerBranch=await StudentProfile.aggregate([
        {
            $group:{
                _id:"$branch",
                totalStudents:{
                    $sum:1
                }
            }
        }
    ])

    await redisClient.set("analytics:students_per_branch",JSON.stringify(studentsPerBranch),{
        EX:150
    })

    return res.status(200).json(
        new ApiResponse(200,studentsPerBranch,"Students per branch")
    )
})
const getCoursesPerTeacher=catchAsync(async(req,res,next)=>{

    const cachedData=await redisClient.get("analytics:courses_per_teacher");
    if(cachedData){
        const results=JSON.parse(cachedData);
        return res.status(200).json(
            new ApiResponse(200,results,"Fetched from redis DB")
        )
    }
    const coursesPerTeacher=await Course.aggregate([
        {
            $group:{
                _id:"$teacher",
                totalCourses:{
                    $sum:1
                }
            }
        },
        {
            $lookup:{
                from:"users",
                localField:"_id",
                foreignField:"_id",
                as:"teacherInfo"
            }
        },
        {
            $unwind:"$teacherInfo"
        },
        {
            $project:{
                _id:0,
                teacherName:"$teacherInfo.name",
                totalCourses:1
            }
        }
    ])

    await redisClient.set("analytics:courses_per_teacher",JSON.stringify(coursesPerTeacher),{
        EX:150
    })

    return res.status(200).json(
        new ApiResponse(200,coursesPerTeacher,"Courses per branch")
    )
})
const getTopCourses=catchAsync(async(req,res,next)=>{

    const cachedData=await redisClient.get("analytics:top_courses");
    if(cachedData){
        const results=JSON.parse(cachedData);
        return res.status(200).json(
            new ApiResponse(200,results,"fetched from redis DB")
        )
    }
    const topCourses=await Enrollment.aggregate([
        {
            $group:{
                _id:"$course",
                totalStudents:{
                    $sum:1
                }
            }
        },
        {
            $sort:{
                totalStudents:-1
            }
        },
        {
            $limit:5
        },
        {
            $lookup:{
                from:"courses",
                localField:"_id",
                foreignField:"_id",
                as:"courseInfo"
            }
        },
        {
            $unwind:"$courseInfo"
        },
        {
            $project:{
                _id:0,
                courseName:"$courseInfo.courseName",
                totalStudents:1
            }
        }
    ])

    await redisClient.set("analytics:top_courses",JSON.stringify(topCourses),{
        EX:150
    })

    return res.status(200).json(
        new ApiResponse(200,topCourses,"Top enrolled courses")
    )
})
const getRecentRegistration=catchAsync(async(req,res,next)=>{

    const cachedData=await redisClient.get("analytics:recent_registrations");
    if(cachedData){
        const result=JSON.parse(cachedData);
        return res.status(200).json(
            new ApiResponse(200,result,"Fetched from redis DB")
        )
    }
    const recentRegistrations=await User.find()
                            .sort({createdAt:-1})
                            .limit(20)
                            .select("-password -accessToken -refreshToken")

    await redisClient.set("analytics:recent_registrations",JSON.stringify(recentRegistrations),{
        EX:150
    })

    return res.status(200).json(
        new ApiResponse(200,recentRegistrations,"Recently registered users")
    )
})
const getStatusData=catchAsync(async(req,res,next)=>{

    const statusData=await StudentProfile.aggregate([
        {
            $group:{
                _id:"$status",
                totalStudents:{
                    $sum:1
                }
            }
        }
    ])

    return res.status(200).json(
        new ApiResponse(200,statusData,"Student status statistics")
    )
})
module.exports={createTeacher,
        createAdmin,
        resetPassword,
        createStudentProfile,
        createTeacherProfile,
        viewStudentProfile,
        viewTeacherProfile,
        editStudentProfile,
        editTeacherProfile,
        deleteUser,
        getDashboard,
        getStudentsPerBranch,
        getCoursesPerTeacher,
        getTopCourses,
        getRecentRegistration,
        getStatusData
    };