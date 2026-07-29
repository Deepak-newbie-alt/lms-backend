const jwt=require("jsonwebtoken");
const User=require("../models/userModel");

const {ApiError}=require("../utils/ApiError");

const auth=async(req,res,next)=>{
    const token=req.cookies?.accessToken || req.headers.authorization?.split(" ")[1];
    if(!token){
        throw new ApiError(401,"Not authenticated");
    }
    let decoded;
    try{
        decoded=jwt.verify(token,process.env.ACCESS_TOKEN_SECRET);
    }catch(err){
        if(err.name==="TokenExpiredError"){
            throw new ApiError(401,"Token expired...Please Login");
        }
        throw new ApiError(401,"Invalid token");
    }
    const user=await User.findById(decoded.id).select("-password");
        
        if(!user){
            throw new ApiError(404,"User not found");
        }

        req.user=user;
        next();
}
const restrictTo=(...roles)=>{
    return(req,res,next)=>{
        if(!roles.includes(req.user.role)){
            throw new ApiError(403,"Forbidden");
        }
        next();
    }
}

const isOwner=(req,res,next)=>{
    if(req.user._id.toString() !== req.params.id){
        throw new ApiError(403,"Forbidden");
    }
    next();
}

const isOwnerOrAdmin=(req,res,next)=>{
    const isOwner=req.user._id.toString() === req.params.id;

    const isAdmin=req.user.role==="admin";

    if(!isAdmin && !isOwner){
        throw new ApiError(403,"Forbidden");
    }
    next();
}

module.exports={auth,restrictTo,isOwner,isOwnerOrAdmin};