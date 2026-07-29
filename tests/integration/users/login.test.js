
const request = require("supertest");
const app=require("../../../app");

const {registerUser}=require("../../helpers/authentication/registerUser");
const loginUser=require("../../helpers/authentication/loginUser");

it("Should login User", async()=>{
    const email=`user${Date.now()}@example.com`;

    const registerRes=await registerUser(email);

    expect(registerRes.statusCode).toBe(201);

    const res=await loginUser(email,"user123@");

    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.email).toBe(email);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.headers["set-cookie"]).toBeDefined();
})

it("Should fail since user is not registered", async()=>{
    const email=`user${Date.now()}@example.com`;

    const res=await loginUser(email,"user123@");

    expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe("User not found");
})

it("Should fail since password is incorrect", async()=>{
    const email=`user${Date.now()}@example.com`;

    const registerRes=await registerUser(email);

    expect(registerRes.statusCode).toBe(201);

    const res=await loginUser(email,"wrong123@");

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe("Invalid credentials");
})

it("Should fail because of invalid data", async()=>{
    const email=`user${Date.now()}@example.com`;

    const registerRes=await registerUser(email);

    expect(registerRes.statusCode).toBe(201);

    const res=await loginUser("User","user123@");
    
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Validation failed");
})