const express=require("express");
const router=express.Router();

const {auth,restrictTo}=require("../middlewares/authMiddleware");
const { enroll, myCourses, enrolledStudents } = require("../controllers/enrollmentController");
const {validator}=require("../middlewares/validationMiddleware");
const {courseQuerySchema}=require("../schemas/courseQuerySchema");
const {enrollmentQuerySchema}=require("../schemas/enrollmentQuerySchema");

/**
 * @swagger
 * /api/enrollments/enroll/:
 *  post:
 *      tags:
 *          - Enrollments
 *      summary: Enroll in course
 *      description: |
 *          Stdents can enroll in courses
 *          **Authentication**: JWT
 *          **Authorization**: Only STUDENT can enroll in a course
 *      security:
 *          - bearerAuth: []
 *      requestBody:
 *          required: true
 *          content:
 *              application/json:
 *                  schema:
 *                      type: object
 *                      required:
 *                          - course
 *                      properties:
 *                          course:
 *                              type: string
 *                              example: 6a21be0388b5351b9fc9a41c
 *      responses:
 *          201:
 *              description: Successfully enrolled
 *              content:
 *                  application/json:
 *                      schema:
 *                          type: object
 *                          properties:
 *                              statusCode:
 *                                  type: integer
 *                                  example: 201
 *                              data:
 *                                  $ref: "#/components/schemas/EnrollmentData"
 *                              message:
 *                                  type: string
 *                                  example: Student enrolled successfully
 *                              success:
 *                                  type: boolean
 *                                  example: true
 *          401:
 *              $ref: "#/components/responses/Unauthorized"
 *          403:
 *              $ref: "#/components/responses/Forbidden"
 *          404:
 *              $ref: "#/components/responses/NotFound"
 *          409:
 *              $ref: "#/components/responses/Conflict"
 *          400:
 *              $ref: "#/components/responses/BadRequest"
 *          500:
 *              $ref: "#/components/responses/ServerError"
 */
router.post("/enroll",auth,restrictTo("student"),enroll);
/**
 * @swagger
 * /api/enrollments/my-courses/:
 *  get:
 *      tags:
 *          - Enrollments
 *      summary: My courses
 *      description: |
 *          Stdents can view the courses he is enrolled in
 *          **Authentication**: JWT
 *      security:
 *          - bearerAuth: []
 *      parameters:
 *          - $ref: "#/components/parameters/Page"
 *          - $ref: "#/components/parameters/Limit"
 *          - $ref: "#/components/parameters/Sort"
 *      responses:
 *          200:
 *              description: Successfully enrolled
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
 *                                    $ref: "#/components/schemas/EnrollmentData"
 *                                  message:
 *                                    type: string
 *                                    example: My courses
 *                                  success:
 *                                    type: boolean
 *                                    example: true
 *          401:
 *              $ref: "#/components/responses/Unauthorized"
 *          404:
 *              $ref: "#/components/responses/NotFound"
 *          400:
 *              $ref: "#/components/responses/BadRequest"
 *          500:
 *              $ref: "#/components/responses/ServerError"
 */
router.get("/my-courses",auth,validator(courseQuerySchema),myCourses);
/**
 * @swagger
 * /api/enrollments/course/{id}/students/:
 *  get:
 *      tags:
 *          - Enrollments
 *      summary: Enrolled students
 *      description: |
 *          Teacher can view the students enrolled in their course
 *          **Authentication**: JWT
 *          **Authorization**: Only TEACHER may use this endpoint. Teacher can only view their own courses.
 *      security:
 *          - bearerAuth: []
 *      parameters:
 *          - $ref: "#/components/parameters/ResourceId"
 *          - $ref: "#/components/parameters/Page"
 *          - $ref: "#/components/parameters/Limit"
 *          - $ref: "#/components/parameters/Sort"
 *      responses:
 *          200:
 *              description: Enrolled students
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
 *                                    $ref: "#/components/schemas/EnrollmentData"
 *                                  message:
 *                                    type: string
 *                                    example: Students fetched successfully
 *                                  success:
 *                                    type: boolean
 *                                    example: true
 *          401:
 *              $ref: "#/components/responses/Unauthorized"
 *          404:
 *              $ref: "#/components/responses/NotFound"
 *          403:
 *              $ref: "#/components/responses/Forbidden"
 *          400:
 *              $ref: "#/components/responses/BadRequest"
 *          500:
 *              $ref: "#/components/responses/ServerError"
 */
router.get("/course/:id/students",auth,restrictTo("teacher"),validator(enrollmentQuerySchema),enrolledStudents);

module.exports=router;