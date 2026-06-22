const {z}=require("zod");

const createAssignmentSchema=z.object({
    body:z.object({
        title:z
        .string()
        .trim()
        .min(1,"Title is required")
        .max(50,"Please keep the title short"),
        description:z
        .string()
        .trim()
        .min(1,"Description is required"),
        course:z
        .string()
        .regex(/^[0-9a-fA-F]{24}$/,"Invalid course id"),
        dueDate:z
        .coerce.date()
        .refine(
            (date)=>date> new Date(),
            "Due date must be in future"
        ),
        maxMarks:z
        .coerce.number()
        .int()
        .positive("Marks must be positive")
    })
})

module.exports={createAssignmentSchema}