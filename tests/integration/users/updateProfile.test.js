const request=require("supertest");
const app=require("../../../app");
const User=require("../../../models/userModel");

const {registerUser} = require("../../helpers/authentication/registerUser");
const loginUser= require("../../helpers/authentication/loginUser");
const updateProfile = require("../../helpers/profile/updateProfile");

describe("PATCH /me",()=>{
    it("Should update profile",async ()=>{
        const email=`user${Date.now()}@example.com`;
        const registerRes=await registerUser(email);
        expect(registerRes.statusCode).toBe(201);

        const loginRes=await loginUser(email,"user123@");
        expect(loginRes.statusCode).toBe(200);
        expect(loginRes.body.data.accessToken).toBeDefined();

        const token=loginRes.body.data.accessToken;
        const name="Edited"
        const res=await updateProfile(token,name);

        expect(res.statusCode).toBe(200);
        expect(res.body.data.name).toBe("Edited");

    })
    it("Should fail because user not found",async ()=>{
        const email=`user${Date.now()}@example.com`;
        const registerRes=await registerUser(email);
        expect(registerRes.statusCode).toBe(201);

        const loginRes=await loginUser(email,"user123@");
        expect(loginRes.statusCode).toBe(200);
        expect(loginRes.body.data.accessToken).toBeDefined();

        const token=loginRes.body.data.accessToken;
        const userId=loginRes.body.data.user._id;

        await User.findByIdAndDelete(userId);
        const name="Edited";
        const res=await updateProfile(token,name);
        
        expect(res.statusCode).toBe(404);
        expect(res.body.message).toBe("User not found");
    })

    it("Should fail because of invalid input",async ()=>{
        const email=`user${Date.now()}@example.com`;
        const registerRes=await registerUser(email);
        expect(registerRes.statusCode).toBe(201);

        const loginRes=await loginUser(email,"user123@");
        expect(loginRes.statusCode).toBe(200);
        expect(loginRes.body.data.accessToken).toBeDefined();

        const token=loginRes.body.data.accessToken;
        const userId=loginRes.body.data.user._id;

        const name="";
        const res=await updateProfile(token,name);
        
        expect(res.statusCode).toBe(400);
        expect(res.body.message).toBe("Validation failed");
    })
})