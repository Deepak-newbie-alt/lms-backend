const {ApiError}=require("../utils/ApiError");

const errorHandler = (err,req,res,next)=>{
    console.log(err)

    if(err.name === "CastError"){

        err = new ApiError(400,"Invalid User");

    }

    if(err.name === "ValidationError"){

        const errors = Object.values(err.errors).map(
            val => val.message
        );

        err = new ApiError(
            400,
            "Validation failed",
            errors
        );
    }

    if(err.name==="MulterError"){
        if(err.code==="LIMIT_FILE_SIZE"){
            err=new ApiError(
            400,
            "File size is too large"
            )
        }
    }

    if(err.code === 11000){

        err = new ApiError(
            400,
            "Email already registered"
        );
    }

    return res.status(err.statusCode || 500).json({
        success:false,
        message:err.message || "Internal server error",
        errors:err.errors || []
    });
}

module.exports={errorHandler};