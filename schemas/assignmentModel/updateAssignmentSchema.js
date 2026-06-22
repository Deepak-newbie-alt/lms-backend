const {z}=require("zod");

const {createAssignmentSchema}=require("./createAssignmentSchema");

const updateAssignmentSchema=z.object({
    body:createAssignmentSchema.shape.body.partial()
    .refine(
        (data)=>Object.keys(data).length>0,
        {message:"Atleast one field must be provided"}
    )
})

module.exports={updateAssignmentSchema};