const express=require("express");
const router=express.Router();

const {auth,restrictTo,isOwner,isOwnerOrAdmin}=require("../middlewares/authMiddleware");
const {validator}=require("../middlewares/validationMiddleware");

const {createTeacherOrAdminSchema}=require("../schemas/createTeacherOrAdminSchema");
const {studentProfileSchema,teacherProfileSchema}=require("../schemas/createProfileSchema");
const {updateStudentProfileSchema,updateTeacherProfileSchema}=require("../schemas/updateProfileSchema");

const {createTeacher,createAdmin,resetPassword, createStudentProfile, createTeacherProfile, viewStudentProfile, viewTeacherProfile, editStudentProfile, editTeacherProfile, deleteUser, getDashboard, getStudentsPerBranch, getCoursesPerTeacher, getTopCourses, getRecentRegistration, getStatusData}=require("../controllers/adminController");
const {getUser}=require("../controllers/userController");

router.post("/createTeacher",auth,restrictTo("admin"),validator(createTeacherOrAdminSchema),createTeacher);
router.post("/createAdmin",auth,restrictTo("admin"),validator(createTeacherOrAdminSchema),createAdmin);
router.post("/reset-password/:id",auth,restrictTo("admin"),resetPassword);

router.post("/create-student-profile/:id",auth,restrictTo("admin"),validator(studentProfileSchema),createStudentProfile);
router.post("/create-teacher-profile/:id",auth,restrictTo("admin"),validator(teacherProfileSchema),createTeacherProfile);
router.get("/student-profile/:id",auth,restrictTo("admin"),viewStudentProfile);
router.get("/teacher-profile/:id",auth,restrictTo("admin"),viewTeacherProfile);
router.patch("/student-profile/:id",auth,restrictTo("admin"),validator(updateStudentProfileSchema),editStudentProfile);
router.patch("/teacher-profile/:id",auth,restrictTo("admin"),validator(updateTeacherProfileSchema),editTeacherProfile);
router.delete("/users/:id",auth,restrictTo("admin"),deleteUser)

router.get("/dashboard",auth,restrictTo("admin"),getDashboard);
router.get("/students-per-branch",auth,restrictTo("admin"),getStudentsPerBranch);
router.get("/courses-per-teacher",auth,restrictTo("admin"),getCoursesPerTeacher);
router.get("/top-courses",auth,restrictTo("admin"),getTopCourses);
router.get("/recent-registrations",auth,restrictTo("admin"),getRecentRegistration);
router.get("/status-data",auth,restrictTo("admin"),getStatusData);
router.get("/:id",auth,isOwnerOrAdmin,getUser);

module.exports=router;