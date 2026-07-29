
const User=require("../../../models/userModel");
const request=require("supertest");
const app=require("../../../app");
const loginUser=require("../../helpers/authentication/loginUser");
const {registerUser}=require("../../helpers/authentication/registerUser");
const {createAuthenticatedUser}=require("../../helpers/authentication/createAuthenticatedUser");


describe("POST /reset-password/:id",()=>{
    it("should reset the password successfully",async()=>{
        const registerRes=await registerUser(`user${Date.now()}@example.com`);
        const userId=registerRes.body.data.id;

        const loginRes=await loginUser("admin@university.in","admin123@");
        const token=loginRes.body.data.accessToken;

        const res=await request(app)
                        .post(`/api/admin/reset-password/${userId}`)
                        .set("Authorization",`Bearer ${token}`)
        expect(res.statusCode).toBe(200);
        expect(res.body.message).toBe("Password reset successfully");
    })
    it("should fail because can't find user",async()=>{
        const registerRes=await registerUser(`user${Date.now()}@example.com`);
        const userId=registerRes.body.data.id;

        const loginRes=await loginUser("admin@university.in","admin123@");
        const token=loginRes.body.data.accessToken;

        await User.findByIdAndDelete(userId);

        const res=await request(app)
                        .post(`/api/admin/reset-password/${userId}`)
                        .set("Authorization",`Bearer ${token}`)
        expect(res.statusCode).toBe(404);
        expect(res.body.message).toBe("User not found");
    })
    it("should fail because of invalid token",async()=>{
        const registerRes=await registerUser(`user${Date.now()}@example.com`);
        const userId=registerRes.body.data.id;

        const loginRes=await loginUser("admin@university.in","admin123@");
        const token=loginRes.body.data.accessToken;

        const res=await request(app)
                        .post(`/api/admin/reset-password/${userId}`)
                        .set("Authorization",`Bearer invalid-token`)
        expect(res.statusCode).toBe(401);
        expect(res.body.message).toBe("Invalid token");
    })
    it("should fail because of unauthorized user",async()=>{
        const registerRes=await registerUser(`user${Date.now()}@example.com`);
        const userId=registerRes.body.data.id;

        const {data}=await createAuthenticatedUser();
        const token=data.accessToken;
        const res=await request(app)
                        .post(`/api/admin/reset-password/${userId}`)
                        .set("Authorization",`Bearer ${token}`)
        expect(res.statusCode).toBe(403);
        expect(res.body.message).toBe("Forbidden");
    })
    it("should fail because of invalid params id",async()=>{
        const registerRes=await registerUser(`user${Date.now()}@example.com`);
        const userId=registerRes.body.data.id;

        const loginRes=await loginUser("admin@university.in","admin123@");
        const token=loginRes.body.data.accessToken;

        const res=await request(app)
                        .post(`/api/admin/reset-password/123`)
                        .set("Authorization",`Bearer ${token}`)
        expect(res.statusCode).toBe(400);
        expect(res.body.message).toBe("Invalid User");
    })
})