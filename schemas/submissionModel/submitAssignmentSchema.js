const {z}=require("zod");

const submitAssignmentSchema=z.object({
    body:z.object({
        submissionUrl:z
        .string()
        .trim()
        .url("Please provide a valid Url")
    })
})

module.exports={submitAssignmentSchema};