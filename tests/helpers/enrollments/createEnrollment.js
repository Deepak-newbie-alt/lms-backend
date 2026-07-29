const request=require("supertest");
const app=require("../../../app");

async function createEnrollment(courseId,userToken){

    const res=await request(app)
                    .post("/api/enrollments/enroll")
                    .set("Authorization",`Bearer ${userToken}`)
                    .send({
                        course: courseId
                    })

    return res;

}

module.exports=createEnrollment;