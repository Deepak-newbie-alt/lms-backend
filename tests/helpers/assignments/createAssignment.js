const request=require("supertest");
const app=require("../../../app");


async function createAssignment(token,body){
    return request(app)
            .post("/api/assignments/create-assignment")
            .set("Authorization",`Bearer ${token}`)
            .send(body)
}

module.exports={createAssignment};