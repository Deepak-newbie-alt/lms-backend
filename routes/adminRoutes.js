const express=require("express");
const router=express.Router();

const {auth,restrictTo,isOwner,isOwnerOrAdmin}=require("../middlewares/authMiddleware");
const {validator}=require("../middlewares/validationMiddleware");

const {createTeacherOrAdminSchema}=require("../schemas/createTeacherOrAdminSchema");

const {createTeacher,createAdmin,resetPassword}=require("../controllers/adminController");
const {getUser,deleteUser}=require("../controllers/userController");

router.post("/createTeacher",auth,restrictTo("admin"),validator(createTeacherOrAdminSchema),createTeacher);
router.post("/createAdmin",auth,restrictTo("admin"),validator(createTeacherOrAdminSchema),createAdmin);
router.post("/reset-password/:id",auth,restrictTo("admin"),resetPassword);

router.get("/:id",auth,isOwnerOrAdmin,getUser);
router.delete("/:id",auth,isOwnerOrAdmin,deleteUser);

module.exports=router;