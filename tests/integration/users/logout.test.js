const request=require("supertest");
const app=require("../../../app");

const {registerUser}=require("../../helpers/authentication/registerUser");
const loginUser=require("../../helpers/authentication/loginUser");
const logoutUser = require("../../helpers/authentication/logoutUser");

describe("POST /logout",()=>{
    it("Should logot user",async()=>{
        const email=`user${Date.now()}@example.com`;

        const registerRes=await registerUser(email);
        expect(registerRes.statusCode).toBe(201);

        const loginRes=await loginUser(email,"user123@");
        expect(loginRes.statusCode).toBe(200);
        expect(typeof loginRes.body.data.accessToken).toBe("string");

        const token=loginRes.body.data.accessToken;

        const res=await logoutUser(token);

        expect(res.statusCode).toBe(200);
        expect(res.body.data).toStrictEqual({});
    })
})