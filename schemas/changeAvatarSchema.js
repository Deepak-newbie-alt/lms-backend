const {z}=require("zod");

const MAX_FILE_SIZE=5000000;
const ACCEPTED_IMAGE_TYPE=["image/jpeg","image/jpg","image/png"];

const changeAvatarSchema=z.object({
    body:z.object({
        image:z
        .string()
        .refine((file)=>file?.size<=MAX_FILE_SIZE,"Image should be less than 5MB")
        .refine((file)=>ACCEPTED_IMAGE_TYPE.includes(file?.type),"Only jpeg,jpg and png are supported")
    })
})

module.exports={changeAvatarSchema};