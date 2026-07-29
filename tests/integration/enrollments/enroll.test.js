const request=require("supertest");
const app = require("../../../app");
const { createAuthenticatedTeacher, createAuthenticatedUser } = require("../../helpers/authentication/createAuthenticatedUser");
const loginUser = require("../../helpers/authentication/loginUser");
const { createCourse } = require("../../helpers/courses/createCourse");

const Course=require("../../../models/courseModel");
const createEnrollment = require("../../helpers/enrollments/createEnrollment");

describe("POST /enroll",()=>{
    it("should be enrolled successfully",async()=>{
        const {courseId}=await createCourse("Test");

        const {email:userEmail,data:userData}=await createAuthenticatedUser();
        const userToken=userData.accessToken;

        const res=await createEnrollment(courseId,userToken);

        expect(res.statusCode).toBe(201);
        expect(res.body.data.course._id).toBe(courseId);
        expect(res.body.data.student.email).toBe(userEmail);
    })
    it("should fail because course not found",async()=>{
        const {courseId}=await createCourse("Test");

        const {email:userEmail,data:userData}=await createAuthenticatedUser();
        const userToken=userData.accessToken;

        await Course.findByIdAndDelete(courseId);

        const res=await createEnrollment(courseId,userToken);

        expect(res.statusCode).toBe(404);
        expect(res.body.message).toBe("Course not found");
    })
    it("should fail because user is already enrolled",async()=>{
        const {courseId}=await createCourse("Test");

        const {email:userEmail,data:userData}=await createAuthenticatedUser();
        const userToken=userData.accessToken;

        await createEnrollment(courseId,userToken);

        const res=await createEnrollment(courseId,userToken);

        expect(res.statusCode).toBe(409);
        expect(res.body.message).toBe("Already enrolled in this course");
    })
    it("should fail to enroll because of unauthenticated token",async()=>{
        const {courseId}=await createCourse("Test");

        const res=await createEnrollment(courseId,"invalid-token");

        expect(res.statusCode).toBe(401);
        expect(res.body.message).toBe("Invalid token");
    })
    it("should fail to enroll because of unauthorized token",async()=>{
        const {courseId}=await createCourse("Test");
        
        const {data: teacherData}=await createAuthenticatedTeacher();
        const teacherEmail=teacherData.email;
        const teacher=await loginUser(teacherEmail,"teacher123@");
        const teacherToken=teacher.body.data.accessToken;

        const res=await createEnrollment(courseId,teacherToken);

        expect(res.statusCode).toBe(403);
        expect(res.body.message).toBe("Forbidden");
    })
})