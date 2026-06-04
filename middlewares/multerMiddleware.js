const multer=require("multer");
const { ApiError } = require("../utils/ApiError");

const upload=multer({
    dest:"public/temp",
    limits:{
        fileSize:5*1024*1024
    },
    fileFilter:(req,file,cb)=>{
        const allowed=[
            "image/jpeg",
            "image/jpg",
            "image/png"
        ]

        if(!allowed.includes(file.mimetype)){
            return cb(
                new ApiError(400,"Only jpeg,jpg and png are allowed")
            );
        }
        cb(null,true);
    }
})

module.exports={upload};