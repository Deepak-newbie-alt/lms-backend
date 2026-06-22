const {z}=require("zod");

const viewAssignmentQuerySchema=z.object({
    query:z.object({
        page:z
        .coerce.number()
        .min(1,"Invalid page number")
        .default(1),
        limit:z
        .coerce.number()
        .min(1,"Invalid limit number")
        .default(3),
        search:z
        .string()
        .optional(),
        sort: z.enum([
            "title",
            "-title",
            "dueDate",
            "-dueDate",
            "maxMarks",
            "-maxMarks",
            "createdAt",
            "-createdAt"
        ]).default("-createdAt")
    })
})

module.exports={viewAssignmentQuerySchema};