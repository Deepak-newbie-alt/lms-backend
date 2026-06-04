const User=require("../models/userModel");
const { catchAsync } = require("../utils/catchAsync");

const {ApiResponse}=require("../utils/ApiResponse");
const {ApiError}=require("../utils/ApiError");

const bcrypt=require("bcrypt");

const createTeacher=catchAsync(async(req,res,next)=>{
    const {name,age,sex}=req.ValidatedData.body;

    const defaultEmail=`${name}@university.in`;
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
    const data=teacher; //could've passed teacher but i thought i should store it in data the pass it like every other response

    return res.status(201).json(
        new ApiResponse(201,data,"Teacher created successfully")
    )
})

const createAdmin=catchAsync(async(req,res,next)=>{
    const {name,age,sex}=req.ValidatedData.body;

    const defaultEmail=`${name}@gmail.com`;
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
module.exports={createTeacher,createAdmin,resetPassword};