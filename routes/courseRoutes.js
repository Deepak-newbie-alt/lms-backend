const express=require("express");
const router=express.Router();

const {createCourse, getAllCourses, getCourse}=require("../controllers/courseController");

const {courseQuerySchema}=require("../schemas/courseQuerySchema");

const {validator}=require("../middlewares/validationMiddleware");
const { auth, restrictTo } = require("../middlewares/authMiddleware");

/**
 * @swagger
 * /api/courses/:
 *   get:
 *      tags:
 *          - Courses
 *      summary: Get all courses
 *      description: User can browse all the available courses
 *      parameters:
 *          - $ref: "#/components/parameters/Search"
 *          - $ref: "#/components/parameters/Page"
 *          - $ref: "#/components/parameters/Limit"
 *      responses:
 *          200:
 *              description: Fetch courses
 *              content:
 *                  application/json:
 *                      schema:
 *                          type: object
 *                          properties:
 *                              statusCode:
 *                                  type: integer
 *                                  example: 200
 *                              data:
 *                                  type: array
 *                                  items:
 *                                      $ref: "#/components/schemas/CourseDetails"
 *                              message:
 *                                  type: string
 *                                  example: Courses fetched successfully
 *                              success:
 *                                  type: boolean
 *                                  example: true
 *          400:
 *              $ref: "#/components/responses/BadRequest"
 *          500:
 *              $ref: "#/components/responses/ServerError"
 */
router.get("/",validator(courseQuerySchema),getAllCourses);
/**
 * @swagger
 * /api/courses/{id}/:
 *   get:
 *      tags:
 *          - Courses
 *      summary: Get course
 *      description: User can get course by id
 *      parameters:
 *          - $ref: "#/components/parameters/ResourceId"
 *      responses:
 *          200:
 *              description: Get a single course by id
 *              content:
 *                  application/json:
 *                      schema:
 *                          type: object
 *                          properties:
 *                              statusCode:
 *                                  type: integer
 *                                  example: 200
 *                              data:
 *                                  $ref: "#/components/schemas/CourseDetails"
 *                              message:
 *                                  type: string
 *                                  example: Course fetched successfully
 *                              success:
 *                                  type: boolean
 *                                  example: true
 *          404:
 *              $ref: "#/components/responses/NotFound"
 *          500:
 *              $ref: "#/components/responses/ServerError"
 */
router.get("/:id",getCourse);
/**
 * @swagger
 * /api/courses/create-course/:
 *   post:
 *      tags:
 *          - Courses
 *      summary: Create course
 *      description: |
 *          Teacher can create courses
 *          **Authentication**: JWT
 *          **Authorization**: Only TEACHER may access this role
 *      security:
 *          - bearerAuth: []
 *      requestBody:
 *          required: true
 *          content:
 *              application/json:
 *                  schema:
 *                      type: object
 *                      required:
 *                          - courseName
 *                      properties:
 *                          courseName:
 *                              type: string
 *      responses:
 *          201:
 *              description: Cretae course
 *              content:
 *                  application/json:
 *                      schema:
 *                          type: object
 *                          properties:
 *                              statusCode:
 *                                  type: integer
 *                                  example: 201
 *                              data:
 *                                  $ref: "#/components/schemas/CourseDetails"
 *                              message:
 *                                  type: string
 *                                  example: Course created successfully
 *                              success:
 *                                  type: boolean
 *                                  example: true
 *          401:
 *              $ref: "#/components/responses/Unauthorized"
 *          403:
 *              $ref: "#/components/responses/Forbidden"
 *          400:
 *              $ref: "#/components/responses/BadRequest"
 *          500:
 *              $ref: "#/components/responses/ServerError"
 */
router.post("/create-course",auth,restrictTo("teacher"),createCourse);


module.exports=router;