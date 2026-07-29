const request=require("supertest");
const app=require("../../../app");
const Attendance=require("../../../models/attendanceModel");

const { setUpAttendance } = require("../../helpers/attendance/createAttendanceSetUp");
const { createAuthenticatedTeacher, createAuthenticatedUser } = require("../../helpers/authentication/createAuthenticatedUser");

const loginUser=require("../../helpers/authentication/loginUser");
const { registerUser } = require("../../helpers/authentication/registerUser");


describe("POST /id/mark",()=>{
    it("should mark the attendance successfully",async()=>{
        const {attendanceId,students,teacherToken}=await setUpAttendance();
        const presentStudents=[];

        students.forEach((data)=>{
            presentStudents.push(data.user._id);
        })

        const res=await request(app)
                        .patch(`/api/attendance/${attendanceId}/mark`)
                        .set("Authorization",`Bearer ${teacherToken}`)
                        .send({presentStudents});

        expect(res.statusCode).toBe(200);
        expect(res.body.data.course.courseName).toBeDefined();
        expect(res.body.data.teacher.name).toBeDefined();
        expect(res.body.data.attendance.filter(a=>a.status=="present")).toHaveLength(presentStudents.length);
    },30000)
    it("should fail because attendance not found",async()=>{
        const {attendanceId,students,teacherToken}=await setUpAttendance();
        const presentStudents=[];

        await Attendance.findByIdAndDelete(attendanceId);        

        const res=await request(app)
                        .patch(`/api/attendance/${attendanceId}/mark`)
                        .set("Authorization",`Bearer ${teacherToken}`)
                        .send({presentStudents});

        expect(res.statusCode).toBe(404);
        expect(res.body.message).toBe("Attendance not found")
    },30000)
    it("should fail because of unauthorized teacher",async()=>{
        const {attendanceId,students}=await setUpAttendance();
        const presentStudents=[];

        students.forEach((data)=>{
            presentStudents.push(data.user._id);
        })

        const {data: teacherData}=await createAuthenticatedTeacher();
        const teacherEmail=teacherData.email;

        const unauthTeacher=await loginUser(teacherEmail,"teacher123@");
        const unauthToken=unauthTeacher.body.data.accessToken;

        const res=await request(app)
                        .patch(`/api/attendance/${attendanceId}/mark`)
                        .set("Authorization",`Bearer ${unauthToken}`)
                        .send({presentStudents});

        expect(res.statusCode).toBe(403);
        expect(res.body.message).toBe("Forbidden, can't access another course attendance")
    },30000)
    it("should fail because of invalid student",async()=>{
        const {attendanceId,students,teacherToken}=await setUpAttendance();
        const presentStudents=[];

        students.forEach((data)=>{
            presentStudents.push(data.user._id);
        })

        const registerRes=await registerUser(`user${Date.now()}@example.com`);

        const invalidStudent=registerRes.body.data.id;
        presentStudents.push(invalidStudent);

        const res=await request(app)
                        .patch(`/api/attendance/${attendanceId}/mark`)
                        .set("Authorization",`Bearer ${teacherToken}`)
                        .send({presentStudents});

        expect(res.statusCode).toBe(400);
        expect(res.body.message).toBe("Invalid student")
    },30000)
    it("should fail because of invalid input",async()=>{
        const {attendanceId,students,teacherToken}=await setUpAttendance();
        const presentStudents=[];

        students.forEach((data)=>{
            presentStudents.push(data.user._id);
        })

        presentStudents.push("not-a-student");

        const res=await request(app)
                        .patch(`/api/attendance/${attendanceId}/mark`)
                        .set("Authorization",`Bearer ${teacherToken}`)
                        .send({presentStudents});

        const messages=res.body.errors.map((e)=>e.message);

        expect(res.statusCode).toBe(400);
        expect(res.body.message).toBe("Validation failed");
        expect(messages).toContain("Invalid student id");
    },30000)
    it("should fail because of duplicate input",async()=>{
        const {attendanceId,students,teacherToken}=await setUpAttendance();
        const presentStudents=[];

        students.forEach((data)=>{
            presentStudents.push(data.user._id);
            presentStudents.push(data.user._id);
        })

        const res=await request(app)
                        .patch(`/api/attendance/${attendanceId}/mark`)
                        .set("Authorization",`Bearer ${teacherToken}`)
                        .send({presentStudents});

        const messages=res.body.errors.map((e)=>e.message);

        expect(res.statusCode).toBe(400);
        expect(res.body.message).toBe("Validation failed");
        expect(messages).toContain("Duplicate Student ids are not allowed");
    },30000)
    it("should fail because of invalid token",async()=>{
        const {attendanceId,students,teacherToken}=await setUpAttendance();
        const presentStudents=[];

        students.forEach((data)=>{
            presentStudents.push(data.user._id);
        })

        const res=await request(app)
                        .patch(`/api/attendance/${attendanceId}/mark`)
                        .set("Authorization",`Bearer invalid-token`)
                        .send({presentStudents});

        expect(res.statusCode).toBe(401);
        expect(res.body.message).toBe("Invalid token");
    },30000)
    it("should fail because of unauthorized user",async()=>{
        const {attendanceId,students,teacherToken}=await setUpAttendance();
        const presentStudents=[];

        students.forEach((data)=>{
            presentStudents.push(data.user._id);
        })

        const {data: userData}=await createAuthenticatedUser();
        const userToken=userData.accessToken;

        const res=await request(app)
                        .patch(`/api/attendance/${attendanceId}/mark`)
                        .set("Authorization",`Bearer ${userToken}`)
                        .send({presentStudents});

        expect(res.statusCode).toBe(403);
        expect(res.body.message).toBe("Forbidden");
    },30000)
})