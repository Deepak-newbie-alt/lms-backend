const {z}=require("zod");

const markAttendanceSchema=z.object({
    body:z.object({
        presentStudents:z
        .array(
            z
            .string()
            .regex(/^[0-9a-fA-F]{24}$/,"Invalid student id")
        )
    }).refine(
        data=>new Set(data.presentStudents).size===data.presentStudents.length,{
            message:"Duplicate Student ids are not allowed"
        }
    )
})

module.exports={markAttendanceSchema};