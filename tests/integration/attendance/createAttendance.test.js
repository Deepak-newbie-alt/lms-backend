const request=require("supertest");
const app=require("../../../app");
const { createCourse } = require("../../helpers/courses/createCourse");
const { enrollStudents } = require("../../helpers/enrollments/enrollMultileStudents");

const Course=require("../../../models/courseModel");
const { createAuthenticatedTeacher, createAuthenticatedUser } = require("../../helpers/authentication/createAuthenticatedUser");
const loginUser = require("../../helpers/authentication/loginUser");
const { record } = require("zod");

describe("POST /id",()=>{
    it("should create a attendance successfully",async()=>{

        const {courseId,teacherToken}=await createCourse("Test");

        const students=await enrollStudents(courseId,3);

        const res=await request(app)
                        .post(`/api/attendance/${courseId}`)
                        .set("Authorization",`Bearer ${teacherToken}`)

        expect(res.statusCode).toBe(201);
        expect(res.body.data.course.courseName).toBeDefined();
        expect(res.body.data.teacher.name).toBeDefined();
        expect(res.body.data.attendance.length).toBe(students.length);
        res.body.data.attendance.forEach(record => {
            expect(record.student.name).toBeDefined();
            expect(record.status).toBe("absent");
        });
    },30000)
    it("should create a attendance with no students enrolled",async()=>{

        const {courseId,teacherToken}=await createCourse("Test");

        const res=await request(app)
                        .post(`/api/attendance/${courseId}`)
                        .set("Authorization",`Bearer ${teacherToken}`)

        expect(res.statusCode).toBe(201);
        expect(res.body.data.course.courseName).toBeDefined();
        expect(res.body.data.teacher.name).toBeDefined();
        expect(res.body.data.attendance).toStrictEqual([]);
    })
    it("should fail because can't find course",async()=>{

        const {courseId,teacherToken}=await createCourse("Test");

        await Course.findByIdAndDelete(courseId);

        const res=await request(app)
                        .post(`/api/attendance/${courseId}`)
                        .set("Authorization",`Bearer ${teacherToken}`)

        expect(res.statusCode).toBe(404);
        expect(res.body.message).toBe("Course not found");
    })
    it("should fail because of unauthorized user",async()=>{

        const {courseId,teacherToken}=await createCourse("Test");

        const {data: teacherData}=await createAuthenticatedTeacher();
        const teacherEmail=teacherData.email;

        const newTeacher=await loginUser(teacherEmail,"teacher123@");
        const unauthToken=newTeacher.body.data.accessToken;

        const res=await request(app)
                        .post(`/api/attendance/${courseId}`)
                        .set("Authorization",`Bearer ${unauthToken}`)

        expect(res.statusCode).toBe(403);
        expect(res.body.message).toBe("Forbidden, This is not your course")
    })
    it("should fail because attendance is already created for today",async()=>{

        const {courseId,teacherToken}=await createCourse("Test");

        const students=await enrollStudents(courseId,3);

        const res=await request(app)
                        .post(`/api/attendance/${courseId}`)
                        .set("Authorization",`Bearer ${teacherToken}`)

        expect(res.statusCode).toBe(201);
        const newRes=await request(app)
                        .post(`/api/attendance/${courseId}`)
                        .set("Authorization",`Bearer ${teacherToken}`)

        expect(newRes.statusCode).toBe(409);
        expect(newRes.body.message).toBe("Attendance already created for today")
    },30000)
    it("should fail because of unauthorized user",async()=>{

        const {courseId}=await createCourse("Test");

        const {data:studentData}=await createAuthenticatedUser();
        const studentToken=studentData.accessToken;

        const res=await request(app)
                        .post(`/api/attendance/${courseId}`)
                        .set("Authorization",`Bearer ${studentToken}`)

        expect(res.statusCode).toBe(403);
        expect(res.body.message).toBe("Forbidden");
    })
    it("should fail because of unauthenticated user",async()=>{

        const {courseId}=await createCourse("Test");

        const res=await request(app)
                        .post(`/api/attendance/${courseId}`)
                        .set("Authorization",`Bearer invalid-token`)

        expect(res.statusCode).toBe(401);
        expect(res.body.message).toBe("Invalid token");
    })
})