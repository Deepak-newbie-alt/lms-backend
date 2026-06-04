const express=require("express");
const router=express.Router();

const {auth,restrictTo}=require("../middlewares/authMiddleware");
const { enroll, myCourses, enrolledStudents } = require("../controllers/enrollmentController");
const {validator}=require("../middlewares/validationMiddleware");
const {courseQuerySchema}=require("../schemas/courseQuerySchema");
const {enrollmentQuerySchema}=require("../schemas/enrollmentQuerySchema");

router.post("/enroll",auth,restrictTo("student"),enroll);
router.get("/my-courses",auth,validator(courseQuerySchema),myCourses);
router.get("/course/:courseId/students",auth,restrictTo("teacher"),validator(enrollmentQuerySchema),enrolledStudents);

module.exports=router;