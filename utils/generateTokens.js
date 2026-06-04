const User=require("../models/userModel");

const generateAccessAndRefreshToken=async(userId)=>{
    const user=await User.findById(userId);
    if(!user){
        throw new Error("User not found")
    }
    const accessToken=user.generateAccessToken();
    const refreshToken=user.generateRefreshToken();

    user.refreshToken=refreshToken;
    await user.save({validateBeforeSave:false});

    return {accessToken,refreshToken};
}

module.exports={generateAccessAndRefreshToken};