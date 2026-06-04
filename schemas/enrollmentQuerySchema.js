const {z}=require("zod");

const enrollmentQuerySchema=z.object({
    query:z.object({
        page:z
        .coerce.number()
        .min(1,"Invalid page number")
        .default(1),

        limit:z
        .coerce.number()
        .min(1,"Invalid limit number")
        .default(3),

        name:z
        .string()
        .optional(),

        sex:z
        .string()
        .optional(),

        sort:z
        .string()
        .optional()
        .default("-createdAt"),

        search:z
        .string()
        .optional()
    })
})

module.exports={enrollmentQuerySchema};