const {z}=require("zod");

const loginSchema=z.object({
    body:z.object({
    email:z
    .string()
    .trim()
    .toLowerCase()
    .email(),
    password:z
    .string()
    })
})

module.exports={loginSchema};