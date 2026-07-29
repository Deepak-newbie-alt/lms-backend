
const request=require("supertest");
const app=require("../../../app");
const loginUser=require("../../helpers/authentication/loginUser");
const { createAuthenticatedUser } = require("../../helpers/authentication/createAuthenticatedUser");

describe("POST /createTeacher",()=>{
    it("should create a new teacher",async()=>{
        const loginRes=await loginUser("admin@university.in","admin123@");
        expect(loginRes.statusCode).toBe(200);
        expect(typeof loginRes.body.data.accessToken).toBe("string");

        const token=loginRes.body.data.accessToken;

        const res=await request(app)
                        .post("/api/admin/createTeacher")
                        .set("Authorization",`Bearer ${token}`)
                        .send({
                            name:"User",
                            age:23,
                            sex:"Male"
                        })
        expect(res.statusCode).toBe(201);
        expect(res.body.data.name).toBe("User");
    })
    it("should fail because of invalid token",async()=>{
        const loginRes=await loginUser("admin@university.in","admin123@");
        expect(loginRes.statusCode).toBe(200);
        expect(typeof loginRes.body.data.accessToken).toBe("string");

        const res=await request(app)
                        .post("/api/admin/createTeacher")
                        .set("Authorization","Bearer invalid-token")
                        .send({
                            name:"User",
                            age:23,
                            sex:"Male"
                        })
        expect(res.statusCode).toBe(401);
        expect(res.body.message).toBe("Invalid token");
    })
    it("should fail because of unauthorized user",async()=>{
        const {email,data}=await createAuthenticatedUser();

        const token=data.accessToken;

        const res=await request(app)
                        .post("/api/admin/createTeacher")
                        .set("Authorization",`Bearer ${token}`)
                        .send({
                            name:"User",
                            age:23,
                            sex:"Male"
                        })
        expect(res.statusCode).toBe(403);
        expect(res.body.message).toBe("Forbidden");
    })
    it("should fail because of invalid input",async()=>{
        const loginRes=await loginUser("admin@university.in","admin123@");
        expect(loginRes.statusCode).toBe(200);
        expect(typeof loginRes.body.data.accessToken).toBe("string");

        const token=loginRes.body.data.accessToken;

        const res=await request(app)
                        .post("/api/admin/createTeacher")
                        .set("Authorization",`Bearer ${token}`)
                        .send({
                            name:"",
                            age:23,
                            sex:"Alien"
                        })
        expect(res.statusCode).toBe(400);
        expect(res.body.message).toBe("Validation failed");
    })
})