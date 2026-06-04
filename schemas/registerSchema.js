const {z, file}=require("zod");

const gender=["Male","Female","Others"];

const MAX_FILE_SIZE=5000000;
const ACCEPTED_IMAGE_TYPE=["image/jpeg","image/jpg","image/png"];

const registerSchema=z.object({
    body:z.object({
    name:z.string().trim().min(1,"name is required").max(30,"Oye, That's too long"),
    age:z.coerce.number().min(1,"please enter a valid age").max(100,"You still kicking?.."),
    sex:z.enum(gender),
    email:z.string().trim().toLowerCase().email("Invalid Email"),
    password:z.string().min(8,"Password is too short").regex(/^\S+$/, "Password must not contain spaces"),
    image:z.string().optional()
    .refine((file)=>file?.size<=MAX_FILE_SIZE,"Image size should be less than 5MB")
    .refine((file)=>ACCEPTED_IMAGE_TYPE.includes(file?.type),"Only jpeg,jpg and png are supported")
    })
})

module.exports={registerSchema};