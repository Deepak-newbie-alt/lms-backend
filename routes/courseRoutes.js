const express=require("express");
const router=express.Router();

const {createCourse, getAllCourses, getCourse}=require("../controllers/courseController");

const {courseQuerySchema}=require("../schemas/courseQuerySchema");

const {validator}=require("../middlewares/validationMiddleware");
const { auth, restrictTo } = require("../middlewares/authMiddleware");

router.get("/",validator(courseQuerySchema),getAllCourses);
router.get("/:id",getCourse);
router.post("/create-course",auth,restrictTo("teacher"),createCourse);


module.exports=router;