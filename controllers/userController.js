const User=require("../models/userModel");
const { catchAsync } = require("../utils/catchAsync");

const bcrypt=require("bcrypt");
const jwt=require("jsonwebtoken");
const { generateAccessAndRefreshToken } = require("../utils/generateTokens");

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
        image:avatar.secure_url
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
    const {email,password}=req.ValidatedData.body;

    const user=await User.findOne({email}).select("+password");

    if(!user){
        throw new ApiError(404,'User not found');
    }

    const isMatch=await bcrypt.compare(password,user.password);
    if(!isMatch){
        throw new ApiError(401,"Invalid credentials");
    }

    const {accessToken,refreshToken}=await generateAccessAndRefreshToken(user._id);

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
const deleteUser=catchAsync(async(req,res,next)=>{
        const userId=req.params.id;

        const user=await User.findByIdAndDelete(userId);

        if(!user){
            throw new ApiError(404,"User not found"); 
        }

        res.status(200).json(
            new ApiResponse(200,{},"User deleted successfully")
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
module.exports={register,login,logout,rotateToken,getAllUsers,deleteUser,getUser,updateProfile,changePassword};