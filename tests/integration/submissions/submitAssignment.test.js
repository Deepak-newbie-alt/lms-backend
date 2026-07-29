const request=require("supertest");
const app=require("../../../app");

const { createAssignment } = require("../../helpers/assignments/createAssignment");
const { createCourse } = require("../../helpers/courses/createCourse");
const { createAuthenticatedUser } = require("../../helpers/authentication/createAuthenticatedUser");
const createEnrollment = require("../../helpers/enrollments/createEnrollment");

const Assignment=require("../../../models/assignmentModel");

//Checking for inActive assignment is pending can only be written after writing updateAssignment

describe("/POST /submit",()=>{
    it("should submit assignment successfully",async()=>{
        const {courseId,teacherToken}=await createCourse("Test");

        const assignmentRes=await createAssignment(teacherToken,{
            title:"test-title",
            description:"Assignment description",
            course:courseId,
            dueDate:"2026-08-26",
            maxMarks: 50
        })

        const assignmentId=assignmentRes.body.data._id;

        const {data: studentData}=await createAuthenticatedUser();
        const studentToken=studentData.accessToken;

        await createEnrollment(courseId,studentToken);
        const submissionUrl= "https://example.com/submissions/assignment1.pdf";
        const res=await request(app)
                        .post(`/api/submissions/${assignmentId}/submit`)
                        .set("Authorization",`Bearer ${studentToken}`)
                        .send({
                            submissionUrl
                        })

        expect(res.statusCode).toBe(201);
        expect(res.body.data.assignment.title).toBeDefined();
        expect(res.body.data.student.name).toBeDefined();
        expect(res.body.data.submissionUrl).toBe(submissionUrl);
    })
    it("should fail because can't find assignment",async()=>{
        const {courseId,teacherToken}=await createCourse("Test");

        const assignmentRes=await createAssignment(teacherToken,{
            title:"test-title",
            description:"Assignment description",
            course:courseId,
            dueDate:"2026-08-26",
            maxMarks: 50
        })

        const assignmentId=assignmentRes.body.data._id;

        const {data: studentData}=await createAuthenticatedUser();
        const studentToken=studentData.accessToken;

        await createEnrollment(courseId,studentToken);

        const submissionUrl= "https://example.com/submissions/assignment1.pdf";

        await Assignment.findByIdAndDelete(assignmentId);
        const res=await request(app)
                        .post(`/api/submissions/${assignmentId}/submit`)
                        .set("Authorization",`Bearer ${studentToken}`)
                        .send({
                            submissionUrl
                        })

        expect(res.statusCode).toBe(404);
        expect(res.body.message).toBe("Assignment not found");
    })
    it("should fail because only enrolled student can submit",async()=>{
        const {courseId,teacherToken}=await createCourse("Test");

        const assignmentRes=await createAssignment(teacherToken,{
            title:"test-title",
            description:"Assignment description",
            course:courseId,
            dueDate:"2026-08-26",
            maxMarks: 50
        })

        const assignmentId=assignmentRes.body.data._id;

        const {data: studentData}=await createAuthenticatedUser();
        const studentToken=studentData.accessToken;

        const submissionUrl= "https://example.com/submissions/assignment1.pdf";

        const res=await request(app)
                        .post(`/api/submissions/${assignmentId}/submit`)
                        .set("Authorization",`Bearer ${studentToken}`)
                        .send({
                            submissionUrl
                        })

        expect(res.statusCode).toBe(403);
        expect(res.body.message).toBe("You are not enrolled in this course");
    })
    it("should fail because of duplicate submissions",async()=>{
        const {courseId,teacherToken}=await createCourse("Test");

        const assignmentRes=await createAssignment(teacherToken,{
            title:"test-title",
            description:"Assignment description",
            course:courseId,
            dueDate:"2026-08-26",
            maxMarks: 50
        })

        const assignmentId=assignmentRes.body.data._id;

        const {data: studentData}=await createAuthenticatedUser();
        const studentToken=studentData.accessToken;

        await createEnrollment(courseId,studentToken);

        const submissionUrl= "https://example.com/submissions/assignment1.pdf";

        await request(app)
                .post(`/api/submissions/${assignmentId}/submit`)
                .set("Authorization",`Bearer ${studentToken}`)
                .send({
                    submissionUrl
                })

        const res=await request(app)
                        .post(`/api/submissions/${assignmentId}/submit`)
                        .set("Authorization",`Bearer ${studentToken}`)
                        .send({
                            submissionUrl
                        })

        expect(res.statusCode).toBe(409);
        expect(res.body.message).toBe("Assignment is already submitted");
    })
    it("should fail because of invalid-token",async()=>{
        const {courseId,teacherToken}=await createCourse("Test");

        const assignmentRes=await createAssignment(teacherToken,{
            title:"test-title",
            description:"Assignment description",
            course:courseId,
            dueDate:"2026-08-26",
            maxMarks: 50
        })

        const assignmentId=assignmentRes.body.data._id;

        const {data: studentData}=await createAuthenticatedUser();
        const studentToken=studentData.accessToken;

        await createEnrollment(courseId,studentToken);
        const submissionUrl= "https://example.com/submissions/assignment1.pdf";
        const res=await request(app)
                        .post(`/api/submissions/${assignmentId}/submit`)
                        .set("Authorization",`Bearer invalid-token`)
                        .send({
                            submissionUrl
                        })

        expect(res.statusCode).toBe(401);
        expect(res.body.message).toBe("Invalid token");
    })
    it("should fail because of unauthorized user",async()=>{
        const {courseId,teacherToken}=await createCourse("Test");

        const assignmentRes=await createAssignment(teacherToken,{
            title:"test-title",
            description:"Assignment description",
            course:courseId,
            dueDate:"2026-08-26",
            maxMarks: 50
        })

        const assignmentId=assignmentRes.body.data._id;

        const {data: studentData}=await createAuthenticatedUser();
        const studentToken=studentData.accessToken;

        await createEnrollment(courseId,studentToken);
        const submissionUrl= "https://example.com/submissions/assignment1.pdf";
        const res=await request(app)
                        .post(`/api/submissions/${assignmentId}/submit`)
                        .set("Authorization",`Bearer ${teacherToken}`)
                        .send({
                            submissionUrl
                        })

        expect(res.statusCode).toBe(403);
        expect(res.body.message).toBe("Forbidden");
    })
    it("should fail because of invalid input",async()=>{
        const {courseId,teacherToken}=await createCourse("Test");

        const assignmentRes=await createAssignment(teacherToken,{
            title:"test-title",
            description:"Assignment description",
            course:courseId,
            dueDate:"2026-08-26",
            maxMarks: 50
        })

        const assignmentId=assignmentRes.body.data._id;

        const {data: studentData}=await createAuthenticatedUser();
        const studentToken=studentData.accessToken;

        await createEnrollment(courseId,studentToken);
        const submissionUrl= "wrongUrl";
        const res=await request(app)
                        .post(`/api/submissions/${assignmentId}/submit`)
                        .set("Authorization",`Bearer ${studentToken}`)
                        .send({
                            submissionUrl
                        })

        expect(res.statusCode).toBe(400);
        expect(res.body.message).toBe("Validation failed");
        expect(res.body.errors[0].message).toBe("Please provide a valid Url");
    })
})