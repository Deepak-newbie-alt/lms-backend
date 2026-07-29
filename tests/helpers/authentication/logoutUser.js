const request=require("supertest");
const app=require("../../../app");

async function logoutUser(token){
    return request(app)
            .post('/api/users/logout')
            .set("Authorization",`Bearer ${token}`)
}

module.exports=logoutUser;