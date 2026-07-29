
const request = require("supertest");
const app=require("../../../app");

async function loginUser(email,password){
    return request(app)
            .post("/api/users/login")
            .send({
                email,
                password
            });
}

module.exports=loginUser;