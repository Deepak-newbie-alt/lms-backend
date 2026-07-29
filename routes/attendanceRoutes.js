const express=require("express");
const router=express.Router();

const {createAttendance,
        markAttendance,
        attendanceHistory,
        myAttendance,
        myAttendanceHistory
    }=require("../controllers/attendanceController");

const {validator}=require("../middlewares/validationMiddleware");
const {auth,restrictTo}=require("../middlewares/authMiddleware");

const {markAttendanceSchema}=require("../schemas/attendanceModel/markAttendanceSchema");
/**
 * @swagger
 *  /api/attendance/{id}/mark/:
 *      patch:
 *          tags:
 *              - Attendance
 *          summary: Mark Attendance
 *          description: |
 *              Teachers can mark attendance
 *              **Authentication**: JWT
 *              **Authorization**: Only TEACHER may access this endpoint.
 *          security:
 *              - bearerAuth: []
 *          parameters:
 *              - $ref: "#/components/parameters/ResourceId"
 *          requestBody:
 *              required: true
 *              content:
 *                  application/json:
 *                      schema:
 *                          type: object
 *                          required:
 *                              - presentStudents
 *                          properties:
 *                              presentStudents:
 *                                  type: array
 *                                  uniqueItems: true
 *                                  items:
 *                                      type: string
 *                                      pattern: "^[0-9a-fA-F]{24}$"
 *                                      example: "6a2a6b9eb4876fc56166235f"
 *          responses:
 *              200:
 *                  description: Mark Attendance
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
 *                                          _id:
 *                                              type: string
 *                                          course:
 *                                              $ref: "#/components/schemas/CoursePreview"
 *                                          teacher:
 *                                              $ref: "#/components/schemas/UserName"
 *                                          date:
 *                                              type: string
 *                                              format: date
 *                                          attendance:
 *                                              type: array
 *                                              items:
 *                                                  $ref: "#/components/schemas/AttendanceData"
 *                                  message:
 *                                      type: string
 *                                      example: Marked attendance successfully
 *                                  success:
 *                                      type: boolean
 *                                      example: true
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              404:
 *                  $ref: "#/components/responses/NotFound"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              400:
 *                  $ref: "#/components/responses/BadRequest"
 *              500:
 *                  $ref: "#/components/responses/ServerError"
 */
router.patch("/:id/mark",auth,restrictTo("teacher"), validator(markAttendanceSchema),markAttendance);
/**
 * @swagger
 *  /api/attendance/{id}/:
 *      post:
 *          tags:
 *              - Attendance
 *          summary: Create Attendance
 *          description: |
 *              **Authentication**: JWT
 *              **Authorization**: Only TEACHER may access this endpoint.
 *          security:
 *              - bearerAuth: []
 *          parameters:
 *              - $ref: "#/components/parameters/ResourceId"
 *          responses:
 *              201:
 *                  description: Create Attendance
 *                  content:
 *                      application/json:
 *                          schema:
 *                              type: object
 *                              properties:
 *                                  statusCode:
 *                                      type: integer
 *                                      example: 201
 *                                  data:
 *                                      type: object
 *                                      properties:
 *                                          _id:
 *                                              type: string
 *                                          course:
 *                                              $ref: "#/components/schemas/CoursePreview"
 *                                          teacher:
 *                                              $ref: "#/components/schemas/UserName"
 *                                          date:
 *                                              type: string
 *                                              format: date
 *                                          attendance:
 *                                              type: array
 *                                              items:
 *                                                  $ref: "#/components/schemas/AttendanceData"
 *                                  message:
 *                                      type: string
 *                                      example: Attendance session created successfully
 *                                  success:
 *                                      type: boolean
 *                                      example: true
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              404:
 *                  $ref: "#/components/responses/NotFound"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              409:
 *                  $ref: "#/components/responses/Conflict"
 *              400:
 *                  $ref: "#/components/responses/BadRequest"
 *              500:
 *                  $ref: "#/components/responses/ServerError"
 */
router.post("/:id",auth,restrictTo("teacher"),createAttendance);
/**
 * @swagger
 * /api/attendance/my/:
 *  get:
 *      tags:
 *          - Attendance
 *      summary: My Attendance
 *      description: |
 *          Student can view his attendance
 *          **Authentication**:JWT
 *          **Authorization**: Only STUDENT may access this endpoint.
 *      security:
 *          - bearerAuth: []
 *      responses:
 *          200:
 *              description: My attendance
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
 *                                      type: object
 *                                      properties:
 *                                          course:
 *                                              type: string
 *                                              example: Nodejs
 *                                          present:
 *                                              type: integer
 *                                              example: 20
 *                                          absent:
 *                                              type: integer
 *                                              example: 5
 *                                          total:
 *                                              type: integer
 *                                              example: 25
 *                                          percentage:
 *                                              type: number
 *                                              format: float
 *                                              example: 80
 *                              message:
 *                                  type: string
 *                                  example: My Attendance
 *                              success:
 *                                  type: boolean
 *                                  example: true
 *                          examples:
 *                              MyAttendance:
 *                                  summary: My Attendance
 *                                  value:
 *                                      statusCode: 200
 *                                      data:
 *                                          - course: Nodejs
 *                                            present: 20
 *                                            absent: 5
 *                                            total: 25
 *                                            percentage: 80
 *                                      message: My Attendance
 *                                      success: true
 *                              NoEnrollment:
 *                                  summary: Not enrolled in any course
 *                                  value:
 *                                      statusCode: 200
 *                                      data: []
 *                                      message: No enrolled in any course
 *                                      success: true
 *          401:
 *              $ref: "#/components/responses/Unauthorized"
 *          403:
 *              $ref: "#/components/responses/Forbidden"
 *          500:
 *              $ref: "#/components/responses/ServerError"
 */
router.get("/my",auth,restrictTo("student"),myAttendance);
/**
 * @swagger
 * /api/attendance/course/{id}/history/:
 *  get:
 *      tags:
 *          - Attendance
 *      summary: Attendance history
 *      description: |
 *          Teachers can view attendance history of their course
 *          **Authentication**:JWT
 *          **Authorization**: Only TEACHER may access this endpoint.
 *      security:
 *          - bearerAuth: []
 *      parameters:
 *              - $ref: "#/components/parameters/ResourceId"
 *      responses:
 *          200:
 *              description: Attendance history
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
 *                                      type: object
 *                                      properties:
 *                                          date:
 *                                              type: string
 *                                              format: date
 *                                          totalStudents:
 *                                              type: integer
 *                                              example: 25
 *                                          present:
 *                                              type: integer
 *                                              example: 20
 *                                          absent:
 *                                              type: integer
 *                                              example: 5
 *                              message:
 *                                  type: string
 *                                  example: Attendance history
 *                              success:
 *                                  type: boolean
 *                                  example: true
 *          401:
 *              $ref: "#/components/responses/Unauthorized"
 *          403:
 *              $ref: "#/components/responses/Forbidden"
 *          404:
 *              $ref: "#/components/responses/NotFound"
 *          500:
 *              $ref: "#/components/responses/ServerError"
 */
router.get("/course/:id/history",auth,restrictTo("teacher"),attendanceHistory);
/**
 * @swagger
 *  /api/attendance/my/{id}/history/:
 *      get:
 *          tags:
 *              - Attendance
 *          summary: My attendance history
 *          description: |
 *              Students can view their attendance history
 *              **Authorization**: JWT
 *              **Authentication**: Only STUDENT may access this endpoint
 *          security:
 *              - bearerAuth: []
 *          parameters:
 *              - $ref: "#/components/parameters/ResourceId"
 *          responses:
 *              200:
 *                  description: My Attendance history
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
 *                                          type: object
 *                                          properties:
 *                                              date:
 *                                                  type: string
 *                                                  format: date
 *                                              status:
 *                                                  $ref: "#/components/schemas/AttendanceStatus"
 *                                  message:
 *                                      type: string
 *                                      example: Attendance history fetched successfully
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
router.get("/my/:id/history",auth,restrictTo('student'),myAttendanceHistory);

module.exports=router;