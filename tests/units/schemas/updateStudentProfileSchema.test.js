const {updateStudentProfileSchema}=require("../../../schemas/updateProfileSchema");

describe("updateStudentProfileSchema",()=>{
    test("successfull update",()=>{
        const res=updateStudentProfileSchema.safeParse({
            body:{
                semester:7,
                branch:"CSE",
                cgpa:9.65
            }
        })

        expect(res.success).toBe(true);
    })

    test("Empty update should fail",()=>{
        const res=updateStudentProfileSchema.safeParse({
            body:{}
        })

        expect(res.success).toBe(false);
    })

    test("invalid branch",()=>{
        const res=updateStudentProfileSchema.safeParse({
            body:{
                branch:"invalid-branch"
            }
        })

        expect(res.success).toBe(false);
    })

    test("invalid cgpa",()=>{
        const res=updateStudentProfileSchema.safeParse({
            body:{
                cgpa:25
            }
        })

        expect(res.success).toBe(false);
    })

    test("invalid semester",()=>{
        const res=updateStudentProfileSchema.safeParse({
            body:{
                semester:17
            }
        })

        expect(res.success).toBe(false);
    })

    test("invalid status",()=>{
        const res=updateStudentProfileSchema.safeParse({
            body:{
                status:"invalid-status"
            }
        })

        expect(res.success).toBe(false);
    })
})