const rateLimit=require("express-rate-limit");

const rateLimitMessage={
        success:false,
        message:"Too many attempts...Try again after 15 minutes",
        errors:[]
    }

const registerLimiter=rateLimit({
    windowMs:15*60*1000,
    limit:3,
    standardHeaders:true,
    legacyHeaders:false,
    message:rateLimitMessage
})

const loginLimiter=rateLimit({
    windowMs:15*60*1000,
    limit:5,
    standardHeaders:true,
    legacyHeaders:false,
    message:rateLimitMessage
})

const refreshLimiter=rateLimit({
    windowMs:15*60*1000,
    limit:25,
    standardHeaders:true,
    legacyHeaders:false,
    message:rateLimitMessage
})

module.exports={registerLimiter,loginLimiter,refreshLimiter};