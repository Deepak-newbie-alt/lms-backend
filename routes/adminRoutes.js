const express=require("express");
const router=express.Router();

const {auth,restrictTo,isOwner,isOwnerOrAdmin}=require("../middlewares/authMiddleware");
const {validator}=require("../middlewares/validationMiddleware");

const {createTeacherOrAdminSchema}=require("../schemas/createTeacherOrAdminSchema");
const {studentProfileSchema,teacherProfileSchema}=require("../schemas/createProfileSchema");
const {updateStudentProfileSchema,updateTeacherProfileSchema}=require("../schemas/updateProfileSchema");

const {createTeacher,createAdmin,resetPassword, createStudentProfile, createTeacherProfile, viewStudentProfile, viewTeacherProfile, editStudentProfile, editTeacherProfile, deleteUser, getDashboard, getStudentsPerBranch, getCoursesPerTeacher, getTopCourses, getRecentRegistration, getStatusData}=require("../controllers/adminController");
const {getUser}=require("../controllers/userController");

/**
 * @swagger
 * /api/admin/createTeacher/:
 *      post:
 *          tags:
 *              - Users
 *          summary: Create Teacher
 *          security:
 *              - bearerAuth: []
 *          description: |
 *              **Authentication**: JWT
 *              **Authorization**: only admins may access this route
 *          requestBody:
 *              $ref: "#/components/requestBodies/CreateUser"
 *          responses:
 *              201:
 *                  description: Teacher created successfully
 *                  content:
 *                      application/json:
 *                          schema:
 *                              $ref: "#/components/schemas/UserInfo"
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              400:
 *                  $ref: "#/components/responses/BadRequest"
 *              500:
 *                  $ref: "#/components/responses/ServerError"
 */
router.post("/createTeacher",auth,restrictTo("admin"),validator(createTeacherOrAdminSchema),createTeacher);
/**
 * @swagger
 * /api/admin/createAdmin/:
 *      post:
 *          tags:
 *              - Users
 *          summary: Create Admin
 *          security:
 *              - bearerAuth: []
 *          description: |
 *              **Authentication**: JWT
 *              **Authorization**: only admins may access this route
 *          requestBody:
 *              $ref: "#/components/requestBodies/CreateUser"
 *          responses:
 *              201:
 *                  description: Admin created successfully
 *                  content:
 *                      application/json:
 *                          schema:
 *                              $ref: "#/components/schemas/UserInfo"
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              400:
 *                  $ref: "#/components/responses/BadRequest"
 *              500:
 *                  $ref: "#/components/responses/ServerError"
 */
router.post("/createAdmin",auth,restrictTo("admin"),validator(createTeacherOrAdminSchema),createAdmin);
/**
 * @swagger
 *  /api/admin/reset-password/{id}:
 *      post:
 *          tags:
 *              - Users
 *          summary: reset Password
 *          security:
 *              - bearerAuth: []
 *          description: |
 *              **Authentication**: JWT
 *              **Authorization**: only admins may access this route
 *          parameters:
 *              - $ref: "#/components/parameters/ResourceId"
 *          responses:
 *              200:
 *                  description: Password reset successfully
 *                  content:
 *                      application/json:
 *                          schema:
 *                              type: object
 *                              properties:
 *                                  statusCode:
 *                                      type: integer
 *                                      example: 200
 *                                  data:
 *                                      type: object
 *                                      example: {}
 *                                  message:
 *                                      type: string
 *                                      example: Password reset successfully
 *                                  success:
 *                                      type: boolean
 *                                      example: true
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              400:
 *                  $ref: "#/components/responses/BadRequest"
 *              500:
 *                  $ref: "#/components/responses/ServerError"
 */
router.post("/reset-password/:id",auth,restrictTo("admin"),resetPassword);
/**
 * @swagger
 *  /api/admin/create-student-profile/{id}:
 *      post:
 *          tags:
 *              - Profile
 *          summary: Create student Profile
 *          security:
 *              - bearerAuth: []
 *          description: |
 *              **Authentication**: JWT
 *              **Authorization**: only admins may access this route
 *          parameters:
 *              - $ref: "#/components/parameters/ResourceId"
 *          requestBody:
 *              required: true
 *              content:
 *                  application/json:
 *                      schema:
 *                          type: object
 *                          properties:
 *                              semester:
 *                                  type: integer
 *                                  minimum: 1
 *                                  maximum: 8
 *                                  default: 1
 *                              branch:
 *                                  $ref: "#/components/schemas/Branch"
 *                              cgpa:
 *                                  type: number
 *                                  format: float
 *                                  minimum: 0
 *                                  maximum: 10
 *                                  default: 0
 *          responses:
 *              201:
 *                  description: Student profile created successfully
 *                  content:
 *                      application/json:
 *                              schema:
 *                                  type: object
 *                                  properties:
 *                                      statusCode:
 *                                          type: integer
 *                                          example: 201
 *                                      data:
 *                                              $ref: "#/components/schemas/StudentProfile"
 *                                      message:
 *                                              type: string
 *                                              example: Student profile created successfully
 *                                      success:
 *                                              type: boolean
 *                                              example: true
 *              409:
 *                  $ref: "#/components/responses/Conflict"
 *              404:
 *                  $ref: "#/components/responses/NotFound"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              400:
 *                  $ref: "#/components/responses/BadRequest"
 *              500:
 *                  $ref: "#/components/responses/ServerError"      
 */
router.post("/create-student-profile/:id",auth,restrictTo("admin"),validator(studentProfileSchema),createStudentProfile);
/**
 * @swagger
 * /api/admin/create-teacher-profile/{id}:
 *   post:
 *     tags:
 *       - Profile
 *     summary: Create Teacher Profile
 *     security:
 *       - bearerAuth: []
 *     description: |
 *       **Authentication**: JWT
 *       **Authorization**: Only admins may access this route.
 *     parameters:
 *          - $ref: "#/components/parameters/ResourceId"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - department
 *               - designation
 *             properties:
 *               department:
 *                  $ref: "#/components/schemas/Department"
 *               designation:
 *                  $ref: "#/components/schemas/Designation"
 *               experienceYears:
 *                 type: integer
 *                 minimum: 0
 *                 default: 0
 *     responses:
 *       201:
 *         description: Profile created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 201
 *                 data:
 *                   $ref: "#/components/schemas/TeacherProfile"
 *                 message:
 *                   type: string
 *                   example: Profile created successfully
 *                 success:
 *                   type: boolean
 *                   example: true
 *       401:
 *         $ref: "#/components/responses/Unauthorized"
 *       403:
 *         $ref: "#/components/responses/Forbidden"
 *       404:
 *         $ref: "#/components/responses/NotFound"
 *       409:
 *         $ref: "#/components/responses/Conflict"
 *       400:
 *         $ref: "#/components/responses/BadRequest"
 *       500:
 *         $ref: "#/components/responses/ServerError"
 */
router.post("/create-teacher-profile/:id",auth,restrictTo("admin"),validator(teacherProfileSchema),createTeacherProfile);
/**
 * @swagger
 *  /api/admin/student-profile/{id}:
 *      get:
 *          tags:
 *              - Profile
 *          summary: Get user Profile
 *          security:
 *              - bearerToken: []
 *          description: |
 *              **Authentication**: JWT
 *              **Authorization**: Only admins may access this route.
 *          parameters:
 *              - $ref: "#/components/parameters/ResourceId"
 *          responses:
 *              200:
 *                  description: Profile fetched successfully
 *                  content:
 *                      application/json:
 *                          schema:
 *                              type: object
 *                              properties:
 *                                  statusCode:
 *                                      type: integer
 *                                      example: 200
 *                                  data:
 *                                      $ref: "#/components/schemas/StudentProfile"
 *                                  message:
 *                                      type: string
 *                                      example: Fetched profile successfully
 *                                  success:
 *                                      type: boolean
 *                                      example: true
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              404:
 *                  $ref: "#/components/responses/NotFound"
 *              500:
 *                  $ref: "#/components/responses/ServerError"
 */
router.get("/student-profile/:id",auth,restrictTo("admin"),viewStudentProfile);
/**
 * @swagger
 *  /api/admin/teacher-profile/{id}:
 *      get:
 *          tags:
 *              - Profile
 *          summary: Get Teacher Profile
 *          security:
 *              - bearerAuth: []
 *          description: |
 *              **Authentication**: JWT
 *              **Authorization**: Only admins may access this route.
 *          parameters:
 *              - $ref: "#/components/parameters/ResourceId"
 *          responses:
 *              200:
 *                  description: Profile fetched successfully
 *                  content:
 *                      application/json:
 *                          schema:
 *                              type: object
 *                              properties:
 *                                  statusCode:
 *                                      type: integer
 *                                      example: 200
 *                                  data:
 *                                      $ref: "#/components/schemas/TeacherProfile"
 *                                  message:
 *                                      type: string
 *                                      example: Profile fetched successfully
 *                                  success:
 *                                      type: boolean
 *                                      example: true
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              404:
 *                  $ref: "#/components/responses/NotFound"
 *              500:
 *                  $ref: "#/components/responses/ServerError"
 */
router.get("/teacher-profile/:id",auth,restrictTo("admin"),viewTeacherProfile);
/**
 * @swagger
 *  /api/admin/student-profile/{id}:
 *      patch:
 *          tags:
 *              - Profile
 *          summary: Update student profile
 *          security:
 *              - bearerAuth: []
 *          description: |
 *              **Authentication**: JWT
 *              **Authorization**: Only admins may access this route.
 *          parameters:
 *              - $ref: "#/components/parameters/ResourceId"
 *          requestBody:
 *              required: true
 *              content:
 *                  application/json:
 *                      schema:
 *                          type: object
 *                          properties:
 *                              registrationNumber:
 *                                      type: string
 *                                      example: STU-CSE-0001
 *                              semester:
 *                                      type: integer
 *                                      minimum: 1
 *                                      maximum: 8
 *                              branch:
 *                                      $ref: "#/components/schemas/Branch"
 *                              cgpa:
 *                                      type: number
 *                                      format: float
 *                                      minimum: 0
 *                                      maximum: 10
 *                                      example: 7
 *                              status:
 *                                      $ref: "#/components/schemas/StudentStatus"
 *          responses:
 *              200:
 *                  description: Profile updated successfully
 *                  content:
 *                      application/json:
 *                          schema:
 *                              type: object
 *                              properties:
 *                                  statusCode:
 *                                      type: integer
 *                                      example: 200
 *                                  data:
 *                                      $ref: "#/components/schemas/StudentProfile"
 *                                  message:
 *                                      type: string
 *                                      example: Profile updated successfully
 *                                  success:
 *                                      type: boolean
 *                                      example: true
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              404:
 *                  $ref: "#/components/responses/NotFound"
 *              400:
 *                  $ref: "#/components/responses/BadRequest"
 *              500:
 *                  $ref: "#/components/responses/ServerError"
 */
router.patch("/student-profile/:id",auth,restrictTo("admin"),validator(updateStudentProfileSchema),editStudentProfile);
/**
 * @swagger
 *  /api/admin/teacher-profile/{id}:
 *      patch:
 *          tags:
 *              - Profile
 *          summary: Update Teacher Profile
 *          security:
 *              - bearerAuth: []
 *          description: |
 *              **Authentication**: JWT
 *              **Authorization**: Only admins may access this route.
 *          parameters:
 *              - $ref: "#/components/parameters/ResourceId"
 *          requestBody:
 *              required: true
 *              content:
 *                  application/json:
 *                      schema:
 *                          type: object
 *                          properties:
 *                              employeeId:
 *                                      type: string
 *                                      example: PR-CSE-0001
 *                              department:
 *                                      $ref: "#/components/schemas/Department"
 *                              designation:
 *                                      $ref: "#/components/schemas/Designation"
 *                              experienceYears:
 *                                      type: integer
 *                                      minimum: 0
 *                                      example: 2
 *                              status:
 *                                      $ref: "#/components/schemas/TeacherStatus"
 *          responses:
 *              200:
 *                  description: Profile updated successfully
 *                  content:
 *                      application/json:
 *                          schema:
 *                              type: object
 *                              properties:
 *                                  statusCode:
 *                                      type: integer
 *                                      example: 200
 *                                  data:
 *                                      $ref: "#/components/schemas/TeacherProfile"
 *                                  message:
 *                                      type: string
 *                                      example: Profile updated successfully
 *                                  success:
 *                                      type: boolean
 *                                      example: true
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              404:
 *                  $ref: "#/components/responses/NotFound"
 *              400:
 *                  $ref: "#/components/responses/BadRequest"
 *              500:
 *                  $ref: "#/components/responses/ServerError"
 */
router.patch("/teacher-profile/:id",auth,restrictTo("admin"),validator(updateTeacherProfileSchema),editTeacherProfile);
/**
 * @swagger
 * /api/admin/users/{id}:
 *      delete:
 *          tags:
 *              - Users
 *          summary: Delete user
 *          security:
 *              - bearerAuth: []
 *          description: |
 *              **Authentication**: JWT
 *              **Authorization**: Only ADMIN may access this route
 *          parameters:
 *              - $ref: "#/components/parameters/ResourceId"
 *          responses:
 *              200:
 *                  description: User deleted successfully
 *                  content:
 *                      application/json:
 *                          schema:
 *                              $ref: "#/components/schemas/UserResponse"
 *              404:
 *                  $ref: "#/components/responses/NotFound"
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              500:
 *                  $ref: "#/components/responses/ServerError"
 */
router.delete("/users/:id",auth,restrictTo("admin"),deleteUser)
/**
 * @swagger
 *  /api/admin/dashboard:
 *      get:
 *          tags:
 *              - Analytics
 *          summary: Get dashboard
 *          description: |
 *              Shows total student, courses, teachers and avg cgpa by branch
 *              **Authentication**: JWT
 *              **Authorization**: Only ADMIN may access this route
 *          security:
 *              - bearerAuth: []
 *          responses:
 *              200:
 *                  description: Dashboard
 *                  content:
 *                      application/json:
 *                          schema:
 *                              type: object
 *                              properties:
 *                                  statusCode:
 *                                      type: integer
 *                                      example: 200
 *                                  data:
 *                                      type: object
 *                                      properties:
 *                                          totalStudents:
 *                                              type: integer
 *                                              example: 25
 *                                          totalTeachers:
 *                                              type: integer
 *                                              example: 10
 *                                          totalCourses:
 *                                              type: integer
 *                                              example: 7
 *                                          avgCGPAbyBranch:
 *                                              type: array
 *                                              items:
 *                                                  type: object
 *                                                  properties:
 *                                                      _id:
 *                                                          type: string
 *                                                          example: CSE
 *                                                      avgCGPA:
 *                                                          type: number
 *                                                          format: float
 *                                                          example: 8.2
 *                                  message:
 *                                          type: string
 *                                          example: Dashboard fetched successfully
 *                                  success:
 *                                          type: boolean
 *                                          example: true
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              500:
 *                  $ref: "#/components/responses/ServerError"   
 */
router.get("/dashboard",auth,restrictTo("admin"),getDashboard);
/**
 * @swagger
 *  /api/admin/students-per-branch:
 *      get:
 *          tags:
 *              - Analytics
 *          summary: Students Per branch
 *          description: |
 *              Shows student per branch
 *              **Authentication**: JWT
 *              **Authorization**: Only ADMIN may access this route
 *          security:
 *              - bearerAuth: []
 *          responses:
 *              200:
 *                  description: Students Per branch
 *                  content:
 *                      application/json:
 *                          schema:
 *                              type: object
 *                              properties:
 *                                  statusCode:
 *                                      type: integer
 *                                      example: 200
 *                                  data:
 *                                      type: array
 *                                      items:
 *                                              type: object
 *                                              properties:
 *                                                      _id:
 *                                                          type: string
 *                                                          example: CSE
 *                                                      totalStudents:
 *                                                          type: integer
 *                                                          example: 30
 *                                  message:
 *                                          type: string
 *                                          example: Students per branch
 *                                  success:
 *                                          type: boolean
 *                                          example: true
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              500:
 *                  $ref: "#/components/responses/ServerError"  
 */
router.get("/students-per-branch",auth,restrictTo("admin"),getStudentsPerBranch);
/**
 * @swagger
 *  /api/admin/courses-per-teacher:
 *      get:
 *          tags:
 *              - Analytics
 *          summary: Courses Analytics
 *          description: |
 *              Shows courses per branch
 *              **Authentication**: JWT
 *              **Authorization**: Only ADMIN may access this route
 *          security:
 *              - bearerAuth: []
 *          responses:
 *              200:
 *                  description: Courses per teacher
 *                  content:
 *                      application/json:
 *                          schema:
 *                              type: object
 *                              properties:
 *                                  statusCode:
 *                                      type: integer
 *                                      example: 200
 *                                  data:
 *                                      type: array
 *                                      items:
 *                                              type: object
 *                                              properties:
 *                                                      teacherName:
 *                                                          type: string
 *                                                          example: Akshat
 *                                                      totalCourses:
 *                                                          type: integer
 *                                                          example: 3
 *                                  message:
 *                                          type: string
 *                                          example: Courses per branch
 *                                  success:
 *                                          type: boolean
 *                                          example: true
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              500:
 *                  $ref: "#/components/responses/ServerError"   
 */
router.get("/courses-per-teacher",auth,restrictTo("admin"),getCoursesPerTeacher);
/**
 * @swagger
 *  /api/admin/top-courses:
 *      get:
 *          tags:
 *              - Analytics
 *          summary: Courses Analytics
 *          description: |
 *              Shows top courses
 *              **Authentication**: JWT
 *              **Authorization**: Only ADMIN may access this route
 *          security:
 *              - bearerAuth: []
 *          responses:
 *              200:
 *                  description: Top courses
 *                  content:
 *                      application/json:
 *                          schema:
 *                              type: object
 *                              properties:
 *                                  statusCode:
 *                                      type: integer
 *                                      example: 200
 *                                  data:
 *                                      type: array
 *                                      items:
 *                                              type: object
 *                                              properties:
 *                                                      courseName:
 *                                                          type: string
 *                                                          example: Nodejs
 *                                                      totalStudents:
 *                                                          type: integer
 *                                                          example: 3
 *                                  message:
 *                                          type: string
 *                                          example: Top courses
 *                                  success:
 *                                          type: boolean
 *                                          example: true
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              500:
 *                  $ref: "#/components/responses/ServerError"   
 */
router.get("/top-courses",auth,restrictTo("admin"),getTopCourses);
/**
 * @swagger
 *  /api/admin/recent-registrations:
 *      get:
 *          tags:
 *              - Analytics
 *          summary: Recent registrations
 *          description: |
 *              Shows recent registrations
 *              **Authentication**: JWT
 *              **Authorization**: Only ADMIN may access this route
 *          security:
 *              - bearerAuth: []
 *          responses:
 *              200:
 *                  description: Recent registrations
 *                  content:
 *                      application/json:
 *                          schema:
 *                              type: object
 *                              properties:
 *                                  statusCode:
 *                                      type: integer
 *                                      example: 200
 *                                  data:
 *                                      type: array
 *                                      items:
 *                                          $ref: "#/components/schemas/User"
 *                                  message:
 *                                          type: string
 *                                          example: Recently registered users
 *                                  success:
 *                                          type: boolean
 *                                          example: true
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              500:
 *                  $ref: "#/components/responses/ServerError"   
 */
router.get("/recent-registrations",auth,restrictTo("admin"),getRecentRegistration);
/**
 * @swagger
 *  /api/admin/status-data:
 *      get:
 *          tags:
 *              - Analytics
 *          summary: Status Analytics
 *          description: |
 *              Shows number of students grouped by status
 *              **Authentication**: JWT
 *              **Authorization**: Only ADMIN may access this route
 *          security:
 *              - bearerAuth: []
 *          responses:
 *              200:
 *                  description: No. of students grouped by status
 *                  content:
 *                      application/json:
 *                          schema:
 *                              type: object
 *                              properties:
 *                                  statusCode:
 *                                      type: integer
 *                                      example: 200
 *                                  data:
 *                                      type: array
 *                                      items:
 *                                              type: object
 *                                              properties:
 *                                                      _id:
 *                                                          $ref: "#/components/schemas/StudentStatus"
 *                                                      totalStudents:
 *                                                          type: integer
 *                                                          example: 22
 *                                  message:
 *                                          type: string
 *                                          example: Student status statistics
 *                                  success:
 *                                          type: boolean
 *                                          example: true
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              500:
 *                  $ref: "#/components/responses/ServerError"   
 */
router.get("/status-data",auth,restrictTo("admin"),getStatusData);
/**
 * @swagger
 * /api/admin/{id}:
 *      get:
 *          summary: Get a user by id
 *          tags:
 *              - Users
 *          security:
 *              - bearerAuth: []
 *          description: |
 *              **Authentication**: Bearer Auth
 * 
 *              **Authorization**:
 *              - role: ADMIN -> admin may access any user data
 *              - role: STUDENT/ TEACHER -> may only access their own resourse
 *          parameters:
 *              - $ref: "#/components/parameters/ResourceId"
 *          responses:
 *              200:
 *                  description: User fetched successfully
 *                  content:
 *                      application/json:
 *                                  schema:
 *                                      $ref: "#/components/schemas/UserResponse"
 *              404:
 *                  $ref: "#/components/responses/NotFound"
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              500:
 *                  $ref: "#/components/responses/ServerError"
 */
router.get("/:id",auth,isOwnerOrAdmin,getUser);

module.exports=router;