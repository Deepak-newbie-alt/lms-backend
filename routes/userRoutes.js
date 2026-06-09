const express=require("express");
const router=express.Router();

const {register,
        login,
        logout,
        rotateToken,
        getAllUsers,
        updateProfile,
        changePassword,
        updateProfilePic,
        deleteProfilePic,
        studentProfile,
        teacherProfile}=require("../controllers/userController");

const {upload}=require("../middlewares/multerMiddleware");
const {registerLimiter,loginLimiter,refreshLimiter}=require("../middlewares/rateLimitMiddleware");


const {registerSchema}=require("../schemas/registerSchema");
const {loginSchema}=require("../schemas/loginSchema");
const { changePasswordSchema }=require("../schemas/changePasswordSchema");
const {querySchema}=require("../schemas/querySchema")

const {auth, restrictTo}=require("../middlewares/authMiddleware");
const {validator}=require("../middlewares/validationMiddleware");

router.post("/register",registerLimiter,upload.single("image"),validator(registerSchema),register);
router.post("/login",loginLimiter,validator(loginSchema),login);
router.post("/logout",auth,logout);
router.post("/refreshToken",refreshLimiter,rotateToken);
router.get("/",validator(querySchema),getAllUsers);

router.patch("/me",auth,updateProfile);
router.patch("/me/avatar",auth,upload.single("image"),updateProfilePic);
router.delete("/me/avatar",auth,deleteProfilePic);
router.patch("/change-password",auth,validator(changePasswordSchema),changePassword);

router.get("/student-profile",auth,restrictTo("student"),studentProfile);
router.get("/teacher-profile",auth,restrictTo("teacher"),teacherProfile);

module.exports=router;