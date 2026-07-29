const {z}=require("zod");

const gender=["Male","Female","Others"];

const updateInfoSchema=z.object({
    body:z.object({
        name:z
        .string()
        .trim()
        .min(1,"name is required")
        .max(30,"Oye, That's too long")
        .optional(),
        age:z
        .coerce
        .number()
        .min(1,"please enter a valid age")
        .max(100,"You still kicking?..")
        .optional(),
        sex:z
        .enum(gender)
        .optional(),
        email:z
        .string()
        .trim()
        .toLowerCase()
        .email("Invalid Email")
        .optional()
    }).refine(
        (data)=>Object.keys(data).length>0,
        {message:"Atleast one field must be provided"}
    )
})

module.exports={updateInfoSchema};