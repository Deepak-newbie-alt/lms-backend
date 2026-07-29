const express=require("express");
const router=express.Router();

const {submitAssignment,
    viewSubmission,
    getAllSubmission,
    gradeSubmission}=require("../controllers/submissionController");

const {auth,restrictTo}=require("../middlewares/authMiddleware");
const {validator}=require("../middlewares/validationMiddleware");

const {submitAssignmentSchema}=require("../schemas/submissionModel/submitAssignmentSchema");
const {gradeSubmissionSchema}=require("../schemas/submissionModel/gradeSubmissionSchema");
/**
 * @swagger
 * /api/submissions/{id}/submit/:
 *      post:
 *          tags:
 *              - Submissions
 *          summary: Submit Assignment
 *          description: |
 *              Student can submit their assignment
 *              **Authentication**: JWT
 *              **Authorization**: Only STUDENT may access this endpoint.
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
 *                              - submissionUrl
 *                          properties:
 *                              submissionUrl:
 *                                  type: string
 *                                  format: uri
 *          responses:
 *              201:
 *                  description: Submit Assignment
 *                  content:
 *                      application/json:
 *                          schema:
 *                              type: object
 *                              properties:
 *                                  statusCode:
 *                                      type: string
 *                                      example: 201
 *                                  data:
 *                                      type: object
 *                                      properties:
 *                                          _id:
 *                                              type: string
 *                                          assignment:
 *                                              type: object
 *                                              properties:
 *                                                  _id:
 *                                                      type: string
 *                                                  title:
 *                                                      type: string
 *                                                      example: Summer Project
 *                                          student:
 *                                              $ref: "#/components/schemas/UserName"
 *                                          submissionUrl:
 *                                                  type: string
 *                                                  format: uri
 *                                          submittedAt:
 *                                                  type: string
 *                                                  format: date
 *                                          marks:
 *                                                  type: integer
 *                                                  example: 25
 *                                          feedback:
 *                                                  type: string
 *                                                  example: Excellent!
 *                                          isLate:
 *                                                  type: boolean
 *                                                  example: false
 *                                  message:
 *                                          type: string
 *                                          example: Submission fetched successfully
 *                                  success:
 *                                          type: boolean
 *                                          example: true
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              404:
 *                  $ref: "#/components/responses/NotFound"
 *              409:
 *                  $ref: "#/components/responses/Conflict"
 *              400:
 *                  $ref: "#/components/responses/BadRequest"
 *              500:
 *                  $ref: "#/components/responses/ServerError"
 */
router.post("/:id/submit",auth,restrictTo("student"),validator(submitAssignmentSchema),submitAssignment);
/**
 * @swagger
 * /api/submissions/my-submissions/:
 *      get:
 *          tags:
 *              - Submissions
 *          summary: My submissions
 *          description: |
 *              Student can view thier submissions
 *              **Authentication**: JWT
 *              **Authorization**: Only STUDENT may access this endpoint.
 *          security:
 *              - bearerAuth: []
 *          responses:
 *              200:
 *                  description: View Submission
 *                  content:
 *                      application/json:
 *                          schema:
 *                              type: object
 *                              properties:
 *                                  statusCode:
 *                                      type: string
 *                                      example: 200
 *                                  data:
 *                                      type: array
 *                                      items:
 *                                          type: object
 *                                          properties:
 *                                              assignment:
 *                                                  type: string
 *                                                  example: Summer Project
 *                                              course:
 *                                                  type: string
 *                                                  example: Nodejs
 *                                              teacher:
 *                                                  type: string
 *                                                  example: Udit
 *                                              marks:
 *                                                  type: integer
 *                                                  example: 27
 *                                              maxMarks:
 *                                                  type: integer
 *                                                  example: 30
 *                                              feedback:
 *                                                  type: string
 *                                                  example: Excellent!! Keep it up!
 *                                              isLate:
 *                                                  type: boolean
 *                                                  example: false
 *                                  message:
 *                                          type: string
 *                                          example: Submission fetched successfully
 *                                  success:
 *                                          type: boolean
 *                                          example: true
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              404:
 *                  $ref: "#/components/responses/NotFound"
 *              500:
 *                  $ref: "#/components/responses/ServerError"
 */
router.get("/my-submissions",auth,restrictTo("student"),viewSubmission);
/**
 * @swagger
 * /api/submissions/{id}/submissions/:
 *      get:
 *          tags:
 *              - Submissions
 *          summary: View all submissions
 *          description: |
 *              View all submission for their course.
 *              **Authentication**: JWT
 *              **Authorization**: Only TEACHER may access this endpoint.
 *          security:
 *              - bearerAuth: []
 *          parameters:
 *              - $ref: "#/components/parameters/ResourceId"
 *          responses:
 *              200:
 *                  description: Fetch submissions
 *                  content:
 *                      application/json:
 *                          schema:
 *                              type: object
 *                              properties:
 *                                  statusCode:
 *                                      type: string
 *                                      example: 200
 *                                  data:
 *                                      type: object
 *                                      properties:
 *                                          _id:
 *                                              type: string
 *                                          assignment:
 *                                              type: object
 *                                              properties:
 *                                                  _id:
 *                                                      type: string
 *                                                  title:
 *                                                      type: string
 *                                                      example: Summer Project
 *                                          student:
 *                                              $ref: "#/components/schemas/UserName"
 *                                          submissionUrl:
 *                                                  type: string
 *                                                  format: uri
 *                                          submittedAt:
 *                                                  type: string
 *                                                  format: date
 *                                          marks:
 *                                                  type: integer
 *                                                  example: 25
 *                                          feedback:
 *                                                  type: string
 *                                                  example: Excellent!
 *                                          isLate:
 *                                                  type: boolean
 *                                                  example: false
 *                                  message:
 *                                          type: string
 *                                          example: Submissions fetched successfully
 *                                  success:
 *                                          type: boolean
 *                                          example: true
 *              401:
 *                  $ref: "#/components/responses/Unauthorized"
 *              403:
 *                  $ref: "#/components/responses/Forbidden"
 *              404:
 *                  $ref: "#/components/responses/NotFound"
 *              500:
 *                  $ref: "#/components/responses/ServerError"
 */
router.get("/:id/submissions",auth,restrictTo("teacher"),getAllSubmission);
/**
 * @swagger
 * /api/submissions/{id}/grade/:
 *  post:
 *      tags:
 *          - Submissions
 *      summary: Grade assignments
 *      description: |
 *          Teachers can grade the submitted assignments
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
 *                      required:
 *                          - marks
 *                          - feedback
 *                      properties:
 *                          marks:
 *                              type: integer
 *                              minimum: 0
 *                              example: 23
 *                          feedback:
 *                              type: string
 *                              example: Good!!
 *      responses:
 *          200:
 *              description: Grade submissions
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
 *                                      _id:
 *                                          type: string
 *                                      assignment:
 *                                          type: object
 *                                          properties:
 *                                              _id:
 *                                                  type: string
 *                                              title:
 *                                                  type: string
 *                                                  example: Summer Project
 *                                              course:
 *                                                  $ref: "#/components/schemas/CoursePreview"
 *                                              teacher:
 *                                                  $ref: "#/components/schemas/UserName"
 *                                      student:
 *                                          $ref: "#/components/schemas/UserName"
 *                                      submissionUrl:
 *                                          type: string
 *                                          format: uri
 *                                      marks:
 *                                          type: integer
 *                                          minimum: 0
 *                                          example: 23
 *                                      feedback:
 *                                          type: string
 *                                          example: Good Job!
 *                                      isLate:
 *                                          type: boolean
 *                                          example: true
 *                                      createdAt:
 *                                          type: string
 *                                          format: date-time
 *                                      updatedAt:
 *                                          type: string
 *                                          format: date-time
 *                              message:
 *                                  type: string
 *                                  example: Assignment Graded successfully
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
router.post("/:id/grade",auth,restrictTo("teacher"),validator(gradeSubmissionSchema),gradeSubmission);

module.exports=router;