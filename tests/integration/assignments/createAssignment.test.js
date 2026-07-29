const {createAuthenticatedTeacher, createAuthenticatedUser}=require("../../helpers/authentication/createAuthenticatedUser");
const { createCourse } = require("../../helpers/courses/createCourse");
const loginUser=require("../../helpers/authentication/loginUser");

const Course=require("../../../models/courseModel");
const { createAssignment } = require("../../helpers/assignments/createAssignment");

describe("POST /create-assignment",()=>{
    it("should create a assignment successfully",async()=>{
        const {courseId,teacherToken}=await createCourse("Test");

        const assignmentRes=await createAssignment(teacherToken,{
            title:"test-title",
            description:"Assignment description",
            course:courseId,
            dueDate:"2026-08-26",
            maxMarks: 50
        })

        expect(assignmentRes.statusCode).toBe(201);
        expect(assignmentRes.body.data.title).toBe("test-title");
        expect(assignmentRes.body.data.description).toBe("Assignment description");
    })
    it("should fail because course not found",async()=>{
        const {courseId,teacherToken}=await createCourse("Test");

        await Course.findByIdAndDelete(courseId);

        const assignmentRes=await createAssignment(teacherToken,{
            title:"test-title",
            description:"Assignment description",
            course:courseId,
            dueDate:"2026-08-26",
            maxMarks: 50
        })

        expect(assignmentRes.statusCode).toBe(404);
        expect(assignmentRes.body.message).toBe("Course not found");
    })
    it("should fail because of trying to access another teacher course",async()=>{
        const {courseId}=await createCourse("Test");

        const {data: fakeTeacherData}=await createAuthenticatedTeacher();
        const fakeTeacherEmail=fakeTeacherData.email;

        const newLoginRes=await loginUser(fakeTeacherEmail,"teacher123@");
        const fakeTeacherToken=newLoginRes.body.data.accessToken;   

        const assignmentRes=await createAssignment(fakeTeacherToken,{
            title:"test-title",
            description:"Assignment description",
            course:courseId,
            dueDate:"2026-08-26",
            maxMarks: 50
        })

        expect(assignmentRes.statusCode).toBe(403);
        expect(assignmentRes.body.message).toBe("This is not your course");
    })
    it("should fail because of invalid token",async()=>{
        const {courseId}=await createCourse("Test");

        const assignmentRes=await createAssignment("invalid-token",{
            title:"test-title",
            description:"Assignment description",
            course:courseId,
            dueDate:"2026-08-26",
            maxMarks: 50
        })

        expect(assignmentRes.statusCode).toBe(401);
        expect(assignmentRes.body.message).toBe("Invalid token");
    })
    it("should fail because of unauthorized user",async()=>{
        const {courseId}=await createCourse("Test");

        const {data: unauthUser}=await createAuthenticatedUser();
        const unauthToken=unauthUser.accessToken;

        const assignmentRes=await createAssignment(unauthToken,{
            title:"test-title",
            description:"Assignment description",
            course:courseId,
            dueDate:"2026-08-26",
            maxMarks: 50
        })

        expect(assignmentRes.statusCode).toBe(403);
        expect(assignmentRes.body.message).toBe("Forbidden");
    })
    it("should fail because of invalid input",async()=>{
        const {courseId,teacherToken}=await createCourse("Test");

        const assignmentRes=await createAssignment(teacherToken,{
            title:"test-title",
            description:"Assignment description",
            course:courseId,
            dueDate:"2026-06-26",
            maxMarks: -10
        })

        const messages = assignmentRes.body.errors.map(e => e.message);

        expect(assignmentRes.statusCode).toBe(400);
        expect(assignmentRes.body.message).toBe("Validation failed");
        expect(messages).toContain("Due date must be in future");
        expect(messages).toContain("Marks must be positive");
    })
    it("should fail because of invalid courseId",async()=>{
        const {courseId,teacherToken}=await createCourse("Test");

        const assignmentRes=await createAssignment(teacherToken,{
            title:"test-title",
            description:"Assignment description",
            course:"wrongId",
            dueDate:"2026-08-26",
            maxMarks: -10
        })

        const messages = assignmentRes.body.errors.map(e => e.message);

        expect(assignmentRes.statusCode).toBe(400);
        expect(assignmentRes.body.message).toBe("Validation failed");
        expect(messages).toContain("Invalid course id");
        expect(messages).toContain("Marks must be positive");
    })
})