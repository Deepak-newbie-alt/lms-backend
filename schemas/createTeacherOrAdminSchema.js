const {z}=require("zod");

const gender=["Male","Female","Others"];

const createTeacherOrAdminSchema=z.object({
    body:z.object({
    name:z
    .string()
    .trim()
    .min(1,"Name is required")
    .max(30,"Name is too long"),
    age:z
    .number()
    .min(1,"Enter a valid age")
    .max(100,"Why are you still here??"),
    sex:z
    .enum(gender,{
        message:"Invalid gender"
    })
    })
})

module.exports={createTeacherOrAdminSchema};