const request=require('supertest');
const app=require("../../../app");

async function updateProfile(token,name){
    return request(app)
            .patch("/api/users/me")
            .set("Authorization",`Bearer ${token}`)
            .send({
                name
            })
}

module.exports=updateProfile;