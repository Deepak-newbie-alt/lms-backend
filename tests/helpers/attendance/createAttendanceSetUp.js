const request=require("supertest");
const app=require("../../../app");

const {createCourse}=require("../courses/createCourse");
const {enrollStudents}=require("../enrollments/enrollMultileStudents");


async function setUpAttendance(){
    
    const {courseId,teacherToken}=await createCourse("Test");
    
    const students=await enrollStudents(courseId,3);
    
    const res=await request(app)
                    .post(`/api/attendance/${courseId}`)
                    .set("Authorization",`Bearer ${teacherToken}`)

    const attendanceId=res.body.data._id;

    return{
        attendanceId,
        students,
        teacherToken
    }
}

module.exports={setUpAttendance};