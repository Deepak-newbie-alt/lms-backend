const {z}=require("zod")

const gender=["Male","Female","Others"];

const querySchema=z.object({
    query:z.object({

    page:z
    .coerce.number()
    .min(1,"Invalid page number")
    .default(1),

    limit:z
    .coerce.number()
    .min(1,"Invalid limit number")
    .max(100,"Limit exceeded the threshold")
    .default(3),

    role:z
    .string()
    .optional(),

    age:z
    .coerce.number()
    .min(1,"Invalid age")
    .optional(),

    sex:z
    .enum(gender)
    .optional(),

    name:z
    .string()
    .optional(),

    sort:z
    .string()
    .optional(),

    search:z
    .string()
    .optional()
    }).passthrough()
})

module.exports={querySchema}