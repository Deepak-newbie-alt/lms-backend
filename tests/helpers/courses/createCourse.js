const request=require("supertest");
const app=require("../../../app");

const {createAuthenticatedTeacher}=require("../authentication/createAuthenticatedUser");
const loginUser=require("../authentication/loginUser");

async function createCourse(courseName){
    const {data: teacherData}=await createAuthenticatedTeacher();
    const teacherEmail=teacherData.email;
    
    const loginRes=await loginUser(teacherEmail,"teacher123@");
    const teacherToken=loginRes.body.data.accessToken;
    
    const course=await request(app)
                    .post("/api/courses/create-course")
                    .set("Authorization",`Bearer ${teacherToken}`)
                    .send({
                        courseName
                    })
    const courseId=course.body.data._id;

    return {
        courseId,
        course,
        teacherToken
    }
}

async function failedCreateCourse(courseName,invalidToken){

    const {data: teacherData}=await createAuthenticatedTeacher();
    const teacherEmail=teacherData.email;
    
    const loginRes=await loginUser(teacherEmail,"teacher123@");
    const teacherToken=loginRes.body.data.accessToken;
    
    const course=await request(app)
                    .post("/api/courses/create-course")
                    .set("Authorization",`Bearer ${invalidToken}`)
                    .send({
                        courseName
                    })

    return {
        course
    }
}

module.exports={createCourse,failedCreateCourse};