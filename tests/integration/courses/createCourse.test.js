const request=require("supertest");
const app = require("../../../app");
const {createAuthenticatedUser}=require("../../helpers/authentication/createAuthenticatedUser");

const {createCourse, failedCreateCourse}=require("../../helpers/courses/createCourse");

describe("POST /create-course",()=>{
    it("should create a new course successfully",async()=>{
        const courseName="Test";
        const {courseId,course: courseRes}=await createCourse(courseName);

        expect(courseRes.statusCode).toBe(201);
        expect(courseRes.body.data.courseName).toBe(courseName);
        expect(courseRes.body.data._id).toBe(courseId);
    })
    it("should fail because of unauthenticated token",async()=>{
        const courseName="Test";
        const {course: courseRes}=await failedCreateCourse(courseName,"invalid-token");

        expect(courseRes.statusCode).toBe(401);
        expect(courseRes.body.message).toBe("Invalid token");
    })
    it("should fail because of unauthorized token",async()=>{
        const {data: unauthUser}=await createAuthenticatedUser();
        const unauthToken=unauthUser.accessToken;
        const courseName="Test";
        const {course: courseRes}=await failedCreateCourse(courseName,unauthToken);

        expect(courseRes.statusCode).toBe(403);
        expect(courseRes.body.message).toBe("Forbidden");
    })
})