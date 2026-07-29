const express=require("express");
const router=express.Router();

const {createAssignment,
    updateAssignment,
    deleteAssignment,
    assignmentDashboard,
    viewAssignment,
    viewThisAssignment}=require("../controllers/assignmentController");

const { auth, restrictTo } = require("../middlewares/authMiddleware");
const {validator}=require("../middlewares/validationMiddleware");

const {createAssignmentSchema}=require("../schemas/assignmentModel/createAssignmentSchema");
const {updateAssignmentSchema}=require("../schemas/assignmentModel/updateAssignmentSchema");
const {viewAssignmentQuerySchema}=require("../schemas/assignmentModel/viewAssignmentQuerySchema");
/**
 * @swagger
 * /api/assignments/create-assignment/:
 *  post:
 *      tags:
 *          - Assignments
 *      summary: Create Assignment
 *      description: |
 *          Teachers can create assignments for students enrolled in their courses.
 *          **Authentication**: JWT
 *          **Authorization**: Only TEACHER may access this endpoint.
 *      security:
 *          - bearerAuth: []
 *      requestBody:
 *          required: true
 *          content:
 *              application/json:
 *                  schema:
 *                      type: object
 *                      required:
 *                          - title
 *                          - description
 *                          - course
 *                          - dueDate
 *                          - maxMarks
 *                      properties:
 *                          title:
 *                              type: string
 *                              minLength: 1
 *                              maxLength: 50
 *                              example: Summer Project
 *                          description:
 *                              type: string
 *                              minLength: 1
 *                              example: Build an fully functional backend project
 *                          course:
 *                              type: string
 *                              example: 6a21be0388b5351b9fc9a41c
 *                          dueDate:
 *                              type: string
 *                              format: date
 *                          maxMarks:
 *                              type: integer
 *                              minimum: 1
 *                              example: 50
 *      responses:
 *          201:
 *              description: Assignment created successfully
 *              content:
 *                  application/json:
 *                      schema:
 *                          type: object
 *                          properties:
 *                              statusCode:
 *                                  type: integer
 *                                  example: 201
 *                              data:
 *                                  $ref: "#/components/schemas/AssignmentData"
 *                              message:
 *                                  type: string
 *                                  example: Assignment created successfully
 *                              success:
 *                                  type: boolean
 *                                  example: true
 *          401:
 *              $ref: "#/components/responses/Unauthorized"
 *          403:
 *              $ref: "#/components/responses/Forbidden"
 *          404:
 *              $ref: "#/components/responses/NotFound"
 *          400:
 *              $ref: "#/components/responses/BadRequest"
 *          500:
 *              $ref: "#/components/responses/ServerError"
 */
router.post("/create-assignment",auth,restrictTo("teacher"),validator(createAssignmentSchema),createAssignment);
/**
 * @swagger
 * /api/assignments/update-assignment/{id}:
 *  patch:
 *      tags:
 *          - Assignments
 *      summary: Update Assignment
 *      description: |
 *          Teachers can update assignments if students didn't submit yet.
 *          **Authentication**: JWT
 *          **Authorization**: Only TEACHER may access this endpoint.
 *      security:
 *          - bearerAuth: []
 *      parameters:
 *          - $ref: "#/components/parameters/ResourceId"
 *      requestBody:
 *          required: true
 *          content:
 *              application/json:
 *                  schema:
 *                      type: object
 *                      properties:
 *                          title:
 *                              type: string
 *                              minLength: 1
 *                              maxLength: 50
 *                              example: Summer Project
 *                          description:
 *                              type: string
 *                              minLength: 1
 *                              example: Build an fully functional backend project
 *                          course:
 *                              type: string
 *                              example: 6a21be0388b5351b9fc9a41c
 *                          dueDate:
 *                              type: string
 *                              format: date
 *                          maxMarks:
 *                              type: integer
 *                              minimum: 1
 *                              example: 50
 *      responses:
 *          200:
 *              description: Assignment updated successfully
 *              content:
 *                  application/json:
 *                      schema:
 *                          type: object
 *                          properties:
 *                              statusCode:
 *                                  type: integer
 *                                  example: 200
 *                              data:
 *                                  $ref: "#/components/schemas/AssignmentData"
 *                              message:
 *                                  type: string
 *                                  example: Assignment updated successfully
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
router.patch("/update-assignment/:id",auth,restrictTo("teacher"),validator(updateAssignmentSchema),updateAssignment);
/**
 * @swagger
 * /api/assignments/delete-assignment/{id}:
 *  delete:
 *      tags:
 *          - Assignments
 *      summary: Delete Assignment
 *      description: |
 *          Teachers can delete assignments of their courses.
 *          **Authentication**: JWT
 *          **Authorization**: Only TEACHER may access this endpoint.
 *      security:
 *          - bearerAuth: []
 *      parameters:
 *          - $ref: "#/components/parameters/ResourceId"
 *      responses:
 *          200:
 *              description: Assignment deleted successfully
 *              content:
 *                  application/json:
 *                      schema:
 *                          type: object
 *                          properties:
 *                              statusCode:
 *                                  type: integer
 *                                  example: 200
 *                              data:
 *                                  type: object
 *                                  example: {}
 *                              message:
 *                                  type: string
 *                                  example: Assignment deleted successfully
 *                              success:
 *                                  type: boolean
 *                                  example: true
 *          401:
 *              $ref: "#/components/responses/Unauthorized"
 *          403:
 *              $ref: "#/components/responses/Forbidden"
 *          404:
 *              $ref: "#/components/responses/NotFound"
 *          400:
 *              $ref: "#/components/responses/BadRequest"
 *          500:
 *              $ref: "#/components/responses/ServerError"
 */
router.delete("/delete-assignment/:id",auth,restrictTo("teacher"),deleteAssignment);
/**
 * @swagger
 * /api/assignments/my/:
 *  get:
 *      tags:
 *          - Assignments
 *      summary: View Assignments
 *      description: |
 *          Students can view the assignment given to them.
 *          **Authentication**: JWT
 *          **Authorization**: Only STUDENT may access this endpoint
 *      security:
 *          - bearerAuth: []
 *      responses:
 *          200:
 *              description: Assignments fetched successfully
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
 *                                      $ref: "#/components/schemas/AssignmentData"
 *                              message:
 *                                  type: string
 *                                  example: Assignments fetched successfully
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
router.get("/my",auth,restrictTo("student"),validator(viewAssignmentQuerySchema),viewAssignment);
/**
 * @swagger
 * /api/assignments/{id}/stats:
 *  get:
 *      tags:
 *          - Assignments
 *      summary: Assignment Dashboard
 *      description: |
 *          Teacher can view assignment dashboard for overall details.
 *          **Authentication**: JWT
 *          **Authorization**: Only TEACHER may access this endpoint
 *      security:
 *          - bearerAuth: []
 *      parameters:
 *          - $ref: "#/components/parameters/ResourceId"
 *      responses:
 *          200:
 *              description: Dashboard fetched successfully
 *              content:
 *                  application/json:
 *                      schema:
 *                          type: object
 *                          properties:
 *                              statusCode:
 *                                  type: integer
 *                                  example: 200
 *                              data:
 *                                  type: object
 *                                  properties:
 *                                      totalStudents:
 *                                          type: integer
 *                                          example: 30
 *                                      submitted:
 *                                          type: integer
 *                                          example: 23
 *                                      pending:
 *                                          type: integer
 *                                          example: 7
 *                                      lateSubmissions:
 *                                          type: integer
 *                                          example: 2
 *                                      avgMarks:
 *                                          type: number
 *                                          format: float
 *                                          example: 34.46
 *                              message:
 *                                  type: string
 *                                  example: Dashboard fetched successfully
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
router.get("/:id/stats",auth,restrictTo("teacher"),assignmentDashboard);
/**
 * @swagger
 * /api/assignments/{id}/:
 *  get:
 *      tags:
 *          - Assignments
 *      summary: View this Assignment
 *      description: |
 *          Students can view a particular assignment if he is enrolled in that course.
 *          **Authentication**: JWT
 *          **Authorization**: Only STUDENT may access this endpoint
 *      security:
 *          - bearerAuth: []
 *      parameters:
 *          - $ref: "#/components/parameters/ResourceId"
 *      responses:
 *          200:
 *              description: Assignment fetched successfully
 *              content:
 *                  application/json:
 *                      schema:
 *                          type: object
 *                          properties:
 *                              statusCode:
 *                                  type: integer
 *                                  example: 200
 *                              data:
 *                                  type: object
 *                                  properties:
 *                                      title:
 *                                          type: string
 *                                          minLength: 1
 *                                          maxLength: 50
 *                                      description:
 *                                          type: string
 *                                          minLength: 1
 *                                      dueDate:
 *                                          type: string
 *                                          format: date
 *                                      teacher:
 *                                          type: string
 *                                          minLength: 1
 *                                      maxMarks:
 *                                          type: integer
 *                                      submitted:
 *                                          type: boolean
 *                                      marks:
 *                                          type: integer
 *                                          minimum: 0
 *                                      feedback:
 *                                          type: string
 *                                      isLate:
 *                                          type: boolean
 *                              message:
 *                                  type: string
 *                                  example: Assignment fetched successfully
 *                              success:
 *                                  type: boolean
 *                                  example: true
 *                      examples:
 *                                      NotSubmitted:
 *                                          description: Assignment not submitted
 *                                          value:
 *                                              title: Summer Project
 *                                              description: Build a fully functional backend project
 *                                              dueDate: 2026-07-26
 *                                              teacher: Akshat
 *                                              maxMarks: 50
 *                                              submitted: false
 *                                              message: Assignment fetched successfully
 *                                              success: true
 *                                      Submitted:
 *                                          description: Assignment already submitted
 *                                          value:
 *                                              title: Summer Project
 *                                              description: Build a fully functional backend project
 *                                              dueDate: 2026-07-26
 *                                              teacher: Akshat
 *                                              maxMarks: 50
 *                                              submitted: true
 *                                              marks: 47
 *                                              feedback: Excellent!! Keep it Up!
 *                                              isLate: false
 *                                              message: Assignment fetched successfully
 *                                              success: true
 *          401:
 *              $ref: "#/components/responses/Unauthorized"
 *          403:
 *              $ref: "#/components/responses/Forbidden"
 *          404:
 *              $ref: "#/components/responses/NotFound"
 *          500:
 *              $ref: "#/components/responses/ServerError"
 */
router.get("/:id",auth,restrictTo("student"),viewThisAssignment);

module.exports=router;