const {changePasswordSchema}=require("../../../schemas/changePasswordSchema");

describe("changePasswordSchema",()=>{
    test("successfull password change",()=>{
        const res=changePasswordSchema.safeParse({
            body:{
            oldPassword:"test123@",
            newPassword:"dummy123@"
            }
        })

        expect(res.success).toBe(true);
    })

    test("same old and new password",()=>{
        const res=changePasswordSchema.safeParse({
            body:{
            oldPassword:"dummy123@",
            newPassword:"dummy123@"
            }
        })

        expect(res.success).toBe(false);
    })
    test("new Password missing",()=>{
        const res=changePasswordSchema.safeParse({
            body:{
                oldPassword:"dummy123@"
            }
        })

        expect(res.success).toBe(false);
    })
})