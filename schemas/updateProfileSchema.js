const {z}=require("zod");

const {studentProfileSchema,teacherProfileSchema}=require("./createProfileSchema");

const updateStudentProfileSchema=z.object({
    body:studentProfileSchema.shape.body.partial()
    .refine(
        (data)=>Object.keys(data).length>0,
        {message:"Atleast one field must be provided"}
    )
})

const updateTeacherProfileSchema=z.object({
    body:teacherProfileSchema.shape.body.partial()
    .refine(
        (data)=>Object.keys(data).length>0,
        {message:"At least one field must be provided"}
    )
})

module.exports={updateStudentProfileSchema,updateTeacherProfileSchema};