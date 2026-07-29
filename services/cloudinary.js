const cloudinary=require("cloudinary").v2;
const fs=require("fs");

const {ApiError}=require("../utils/ApiError");

cloudinary.config({
    cloud_name:process.env.CLOUD_NAME,
    api_key:process.env.CLOUD_API_KEY,
    api_secret:process.env.CLOUD_API_SECRET
})


const uploadOnCloudinary=async(localFilePath)=>{

    if(!localFilePath){
        throw new ApiError(400,"Please provide a file path");
    }
    
    try {
        const response=await cloudinary.uploader.upload(localFilePath,{
            resource_type:"auto"
        })
        fs.unlinkSync(localFilePath);
        return response;
    } catch (error) {
        if(fs.existsSync(localFilePath)){
            fs.unlinkSync(localFilePath);
        }

        throw new ApiError(500,"Failed to upload image");
    }
};

module.exports={uploadOnCloudinary};