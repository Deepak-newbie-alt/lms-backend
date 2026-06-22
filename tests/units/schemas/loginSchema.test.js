const {loginSchema}=require("../../../schemas/loginSchema");

describe("loginSchema",()=>{
    test("valid input",()=>{
        const res=loginSchema.safeParse({
            body:{
                email:"dummy@test.com",
                password:"dummy123@"
            }
        })

        expect(res.success).toBe(true);
    })

    test("password missing",()=>{
        const res=loginSchema.safeParse({
            body:{
                email:"dummy@test.com"
            }
        })

        expect(res.success).toBe(false);
    })

    test("invalid email",()=>{
        const res=loginSchema.safeParse({
            body:{
                email:"invalid-email",
                password:"dummy123@"
            }
        })

        expect(res.success).toBe(false);
    })
})