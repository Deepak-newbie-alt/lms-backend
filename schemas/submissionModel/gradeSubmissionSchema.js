const {z}=require("zod");

const gradeSubmissionSchema=z.object({
    body:z.object({
        marks:z
        .coerce.number(),
        feedback:z
        .string()
        .trim()
    })
})

module.exports={gradeSubmissionSchema};