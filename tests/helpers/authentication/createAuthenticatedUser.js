const request=require("supertest");
const app=require("../../../app");
const {registerUserWithImage,registerUser}=require("../authentication/registerUser");
const loginUser = require("./loginUser");


async function createAuthenticatedUser({withImage=false}={}){
    const email=`user${Date.now()}@example.com`;
    if(withImage){
        await registerUserWithImage(email);
    }else{
        await registerUser(email);
    }

    const loginRes=await loginUser(email,"user123@");

    return {
        email,
        data: loginRes.body.data
    }
}

async function createAuthenticatedTeacher(){
    
    const loginRes=await loginUser("admin@university.in","admin123@");
    const token=loginRes.body.data.accessToken;

    const res=await request(app)
                        .post("/api/admin/createTeacher")
                        .set("Authorization",`Bearer ${token}`)
                        .send({
                            name:"User",
                            age:23,
                            sex:"Male"
                        })

    return {
        data: res.body.data
    }
}

module.exports={createAuthenticatedUser,createAuthenticatedTeacher};