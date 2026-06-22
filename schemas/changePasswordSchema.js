 const {z}=require("zod");

const changePasswordSchema=z.object({
    body:z.object({
    oldPassword:z
    .string(),
    newPassword:z
    .string()
    .min(8,"Password too short")
    .regex(/^\S+$/, "Password must not contain spaces")
}).refine(
    data=>data.oldPassword !== data.newPassword,{
        message:"Old and new Password can't be same"
    }
)
})

module.exports={changePasswordSchema};