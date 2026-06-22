const redisClient=require("../config/redisClient");

const User=require("../models/userModel");
const StudentProfile=require("../models/studentProfileModel");
const TeacherProfile=require("../models/teacherProfileModel");

const { catchAsync } = require("../utils/catchAsync");

const bcrypt=require("bcrypt");
const jwt=require("jsonwebtoken");
const { generateAccessAndRefreshToken } = require("../utils/generateTokens");

const cloudinary=require("cloudinary").v2;
const {uploadOnCloudinary}=require("../services/cloudinary");

const {ApiError}=require("../utils/ApiError");
const {ApiResponse}=require("../utils/ApiResponse");
const { ApiFeatures } = require("../utils/ApiFeatures");

const options={
    httpOnly:true,
    secure:false
}

const register=catchAsync(async(req,res,next)=>{
    const {name,age,sex,email,password}=req.ValidatedData.body;

    const existingUser=await User.findOne({email});
    if(existingUser){
        throw new ApiError(400,"User already registered");
    }

    const hashedPassword=await bcrypt.hash(password,10);

    const avatar=await uploadOnCloudinary(req.file.path);

    const user=await User.create({
        name,
        age,
        sex,
        email,
        password:hashedPassword,
        image:{
            url:avatar.secure_url,
            publicId:avatar.public_id
        }
    });

    const data= {
            name:user.name,
            age:user.age,
            sex:user.sex,
            email:user.email
            }

    res.status(201).json(
        new ApiResponse(201,data,"User registered successfully")
    );  
})
const login=catchAsync(async(req,res,next)=>{
    console.log("Login controller entered");
    
    const {email,password}=req.ValidatedData.body;

    console.log('Before findOne');
    const user=await User.findOne({email}).select("+password");
    console.log("after findOne")

    if(!user){
        throw new ApiError(404,'User not found');
    }
    console.log("before bcrypt");
    const isMatch=await bcrypt.compare(password,user.password);
    console.log("after bcrypt");
    if(!isMatch){
        throw new ApiError(401,"Invalid credentials");
    }
    console.log("before token generation");
    const {accessToken,refreshToken}=await generateAccessAndRefreshToken(user._id);
    console.log("After token generation")

    const loggedInUser=await User.findById(user._id).select("-password -refreshToken");

    const data={
        user:loggedInUser,
        accessToken:accessToken,
        refreshToken:refreshToken
    }

    return res.status(200)
    .cookie("accessToken",accessToken,options)
    .cookie("refreshToken",refreshToken,options)
    .json(
        new ApiResponse(200,data,"Logged In successfully")
    )
})

const logout=catchAsync(async(req,res,next)=>{
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset:{
                refreshToken:1
            }
        },
        {
            new:true
        }
    )

    return res
    .status(200)
    .clearCookie("accessToken",options)
    .clearCookie("refreshToken",options)
    .json(
        new ApiResponse(200,{},"User logged out successfully")
    )
})

const rotateToken=catchAsync(async(req,res)=>{
    const incomingRefreshToken=req.cookies?.refreshToken;

    if(!incomingRefreshToken){
        throw new ApiError(401,"Unauthorized");
    }
    const decoded=jwt.verify(incomingRefreshToken,process.env.REFRESH_TOKEN_SECRET);
    const user=await User.findById(decoded.id);
                                                    
    if(!user){
        throw new ApiError(401,"Invalid token");
    }
                                                    
    if(incomingRefreshToken !== user.refreshToken){
        throw new ApiError(401,'Invalid refresh Token');
    }

    const {accessToken,refreshToken}=await generateAccessAndRefreshToken(user._id);

    const data={
        accessToken:accessToken,
        refreshToken:refreshToken
    }
                                                    
    return res.status(200)
    .cookie("accessToken",accessToken,options)
    .cookie("refreshToken",refreshToken,options)
    .json(
        new ApiResponse(200,data,"Token refreshed successfully")
    )
})

const getAllUsers=catchAsync(async(req,res,next)=>{
    const features=new ApiFeatures(
        User.find(),
        req.ValidatedData.query
    )
    .search("name")
    .filter()
    .sort()
    .paginate()
    const users=await features.query;

    res.status(200).json(
        new ApiResponse(200,users,"User fetched successfully")
    )
})

const getUser=catchAsync(async(req,res,next)=>{
        const userId=req.params.id;

        const user=await User.findById(userId).select("-password -refreshToken");

        if(!user){
            throw new ApiError(404,"User not found");
        }

        const data=user;
        res.status(200).json(
            new ApiResponse(200,data,"Fetched user successfully")
        )
})

const updateProfile=catchAsync(async(req,res,next)=>{
    const allowedFields=["name","age","sex","email"];

    const filteredBody={};

    Object.keys(req.body).forEach((key)=>{
        if(allowedFields.includes(key)){
            filteredBody[key]=req.body[key];
        }
    })

    const updatedProfile=await User.findByIdAndUpdate(req.user._id,filteredBody,{runValidators:true,new:true});

    if(!updatedProfile){
        throw new ApiError(404,"User not found");
    }

    const data=updatedProfile;
    return res.status(200).json(
        new ApiResponse(200,data,"Profile updated successfully")
    )
})

const changePassword=catchAsync(async(req,res,next)=>{
    const {oldPassword,newPassword}=req.ValidatedData.body;

    const user=await User.findById(req.user._id).select("+password");

    if(!user){
        throw new ApiError(404,"User not found");
    }

    const isMatch=await bcrypt.compare(oldPassword,user.password);
    if(!isMatch){
        throw new ApiError(401,'Invalid credentials')
    }

    const hashedPassword=await bcrypt.hash(newPassword,10);

    user.password=hashedPassword;
    await user.save();

    return res.status(200).json(
        new ApiResponse(200,{},"Password updated suceesfully")
    )
})

const updateProfilePic=catchAsync(async(req,res,next)=>{
    const oldPublicId=req.user.image?.publicId;

    if(!req.file){
        throw new ApiError(400,"Image is required");
    }
    const avatar=await uploadOnCloudinary(req.file.path);

    if(!avatar){
        throw new ApiError(400,"Please give a valid path for updating pic");
    }

    try {
    const user=await User.findByIdAndUpdate(
        req.user._id,
        {
            image:{
                url:avatar.secure_url,
                publicId:avatar.public_id
            }
        },
        {
            returnDocument:"after"
        }
    )
    if(!user){
        throw new ApiError(404,"User not found")
    }
    } catch (error) {
        const deleted=await cloudinary.uploader.destroy(
            avatar.public_id
        )

        if(deleted.result!=="ok"){
            console.error("Failed to destroy cleaup upload",error);
        }

        throw new ApiError(400,"Failed to upload pic")
    }

    if(oldPublicId){
        try{
        await cloudinary.uploader.destroy(
        oldPublicId
        );
        }catch(error){
        console.error(
            "Failed to delete old image",
            error
        );
        }
    }
    return res.status(200)
    .json(
        new ApiResponse(200,{},"Profile pic updated successfully")
    );
})

const deleteProfilePic=catchAsync(async(req,res,next)=>{
    if(!req.user.image){
        throw new ApiError(400,"You don't have profile pic to delete")
    }

    const user=await User.findById(req.user._id).select("-password -refreshToken");
    const deleted=await cloudinary.uploader.destroy(
        req.user.image.publicId
    )

    if(deleted.result !=="ok"){
        throw new ApiError(400,"Failed to delete profile pic")
    }
    user.image=undefined;
    await user.save();

    return res.status(200).json(
        new ApiResponse(200,user,"Profile pic deleted successfully")
    )
})
const studentProfile=catchAsync(async(req,res,next)=>{
    const userId=req.user._id;

    const myProfile=await StudentProfile.findOne({
        studentId:userId
    })
    .populate("studentId","name age sex email");

    if(!myProfile){
        throw new ApiError(404,"Student profile not found");
    }

    return res.status(200).json(
        new ApiResponse(200,myProfile,"Profile fetched successfully")
    );
})
const teacherProfile=catchAsync(async(req,res,next)=>{
    const userId=req.user._id;

    const myProfile=await TeacherProfile.findOne({
        teacherId:userId
    })
    .populate("teacherId","name age sex email");

    if(!myProfile){
        throw new ApiError(404,"Teacher profile not found");
    }

    return res.status(200).json(
        new ApiResponse(200,myProfile,"Profile fetched successfully")
    );
})
module.exports={register,login,logout,rotateToken,getAllUsers,getUser,updateProfile,changePassword,updateProfilePic,deleteProfilePic,studentProfile,teacherProfile};