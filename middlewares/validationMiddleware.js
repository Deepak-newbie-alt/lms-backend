const {ApiError}=require("../utils/ApiError");

const validator = (schema) => (req,res,next)=>{

    console.log("Validator entered");
    

    const result = schema.safeParse({
        body:req.body,
        query:req.query,
        params:req.params
    });

    if(!result.success){

    const errors=result.error.issues.map(err => ({
        field: err.path[0],
        message: err.message
    }))
    throw new ApiError(400,"Validation failed",errors);
    }
    req.ValidatedData = result.data;

    next();
}

module.exports = { validator };