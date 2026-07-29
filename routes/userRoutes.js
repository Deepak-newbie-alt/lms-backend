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
const {querySchema}=require("../schemas/querySchema");
const {updateInfoSchema}=require("../schemas/updateInfoSchema");

const {auth, restrictTo}=require("../middlewares/authMiddleware");
const {validator}=require("../middlewares/validationMiddleware");

/**
 * @swagger
 * components:
 *      securitySchemes:
 *              bearerAuth:
 *                      type: http
 *                      scheme: bearer
 *                      bearerFormat: JWT
 *      schemas:
 *              ApiError:
 *                      type: object
 *                      properties:
 *                              success:
 *                                      type: boolean
 *                                      example: false
 *                              message:
 *                                      type: string
 *                              errors:
 *                                      type: array
 *                                      items:
 *                                              type: object
 *                                              properties:
 *                                                      field:
 *                                                              type: string
 *                                                      message:
 *                                                              type: string
 *              User:
 *                      type: object
 *                      properties:
 *                              image:
 *                                      $ref: "#/components/schemas/Image"
 *                              _id:
 *                                      type: string
 *                                      example: 6a21be0388b5351b9fc9a41c
 *                              name:
 *                                      type: string
 *                                      example: Deepak
 *                              age:
 *                                      type: integer
 *                                      example: 22
 *                              sex:
 *                                      type: string
 *                                      enum:
 *                                              - Male
 *                                              - Female
 *                                              - Others
 *                                      example: Male
 *                              email:
 *                                      type: string
 *                                      format: email
 *                                      example: user@example.com
 *                              role:
 *                                      type: string
 *                                      enum:
 *                                              - admin
 *                                              - teacher
 *                                              - student
 *                                      example: student
 *                              createdAt:
 *                                      type: string
 *                                      format: date-time
 *                              updatedAt:
 *                                      type: string
 *                                      format: date-time
 *              UserInfo:
 *                      type: object
 *                      properties:
 *                              _id:
 *                                      type: string
 *                                      example: 6a21be0388b5351b9fc9a41c
 *                              name:
 *                                      type: string
 *                                      example: Deepak
 *                              age:
 *                                      type: integer
 *                                      example: 22
 *                              sex:
 *                                      type: string
 *                                      enum:
 *                                              - Male
 *                                              - Female
 *                                              - Others
 *                                      example: Male
 *                              email:
 *                                      type: string
 *                                      format: email
 *                                      example: user@example.com
 *                              role:
 *                                      type: string
 *                                      enum:
 *                                              - admin
 *                                              - teacher
 *                                              - student
 *                                      example: student
 *                              createdAt:
 *                                      type: string
 *                                      format: date-time
 *                              updatedAt:
 *                                      type: string
 *                                      format: date-time
 *              UserSummary:
 *                      type: object
 *                      properties:
 *                              _id:
 *                                      type: string
 *                              name:
 *                                      type: string
 *                                      example: Deepak
 *                              age:
 *                                      type: integer
 *                                      minimum: 1
 *                                      maximum: 100
 *                                      example: 22
 *                              sex:
 *                                      $ref: "#/components/schemas/Sex"
 *                              email:
 *                                      type: string
 *                                      format: email
 *                                      example: user@example.com
 *              UserName:
 *                      type: object
 *                      properties:
 *                              _id:
 *                                      type: string
 *                              name:
 *                                      type: string
 *                                      example: Deepak
 *              Image:
 *                      type: object
 *                      properties:
 *                              url:
 *                                      type: string
 *                                      example: "https://res.cloudinary.com/de95xbcpe/image/upload/sample.jpg"
 *                              publicId:
 *                                      type: string
 *                                      example: "yth5piph9bfog9znmklr"
 *              UserPreview:
 *                      type: object
 *                      properties:
 *                              _id:
 *                                  type: string
 *                              name:
 *                                  type: string
 *                                  example: Udit
 *                              email:
 *                                  type: string
 *                                  format: email
 *                                  example: user@example.com
 *              UserResponse:
 *                      type: object
 *                      properties:
 *                              statusCode:
 *                                      type: integer
 *                              data:
 *                                      $ref: "#/components/schemas/User"
 *                              message:
 *                                      type: string
 *                              success:
 *                                      type: boolean
 *                                      example: true
 *              AssignmentData:
 *                      type: object
 *                      properties:
 *                              _id:
 *                                      type: string
 *                              title:
 *                                      type: string
 *                                      minLength: 1
 *                                      maxLength: 50
 *                                      example: Summer Project
 *                              description:
 *                                      type: string
 *                                      minLength: 1
 *                                      example: Build an fully functional backend project
 *                              course:
 *                                      $ref: "#/components/schemas/CoursePreview"
 *                              teacher:
 *                                      $ref: "#/components/schemas/UserName"
 *                              dueDate:
 *                                      type: string
 *                                      format: date
 *                              maxMarks:
 *                                      type: integer
 *                                      minimum: 1
 *                                      example: 50
 *                              isActive:
 *                                      type: boolean
 *                                      example: true
 *                              createdAt:
 *                                      type: string
 *                                      format: date-time
 *                              updatedAt:
 *                                      type: string
 *                                      format: date-time
 *              TeacherProfile:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     teacherId:
 *                       $ref: "#/components/schemas/UserSummary"
 *                     employeeId:
 *                       type: string
 *                       example: PR-CSE-0001
 *                     department:
 *                       $ref: "#/components/schemas/Department"
 *                     designation:
 *                       $ref: "#/components/schemas/Designation"
 *                     experienceYears:
 *                       type: integer
 *                       example: 2
 *                     status:
 *                       $ref: "#/components/schemas/TeacherStatus"
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2026-07-02T10:30:00.000Z"
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2026-07-02T10:30:00.000Z"
 *              StudentProfile:
 *                                        type: object
 *                                        properties:
 *                                          _id:
 *                                              type: string
 *                                          studentId:
 *                                              $ref: "#/components/schemas/UserSummary"
 *                                          registrationNumber:
 *                                                      type: string
 *                                                      example: STU-CSE-0001
 *                                          semester:
 *                                                      type: integer
 *                                                      example: 1
 *                                          branch:
 *                                                      $ref: "#/components/schemas/Branch"
 *                                          cgpa:
 *                                                      type: number
 *                                                      format: float
 *                                                      example: 7.5
 *                                          status:
 *                                                      $ref: "#/components/schemas/StudentStatus"
 *                                          createdAt:
 *                                                      type: string
 *                                                      format: date-time
 *                                          updatedAt:
 *                                                      type: string
 *                                                      format: date-time
 *              Department:
 *                 type: string
 *                 enum:
 *                   - CSE
 *                   - IT
 *                   - EE
 *                   - ME
 *                   - CE
 *                   - BA
 *                   - ECO
 *                   - AF
 *                   - PSY
 *                   - SOC
 *                   - POL
 *                   - LAW
 *                   - EDU
 *                   - NUR
 *                   - PH
 *                 example: CSE
 *              Designation:
 *                 type: string
 *                 enum:
 *                   - HOD
 *                   - PR
 *                   - AP
 *                   - ASP
 *                   - LP
 *                   - TA
 *                   - RA
 *                   - DEAN
 *                   - COORD
 *                   - MENTOR
 *                   - INSTR
 *                   - TUTOR
 *                 example: PR
 *              Branch:
 *                      type: string
 *                      enum:
 *                              - CSE
 *                              - ECE
 *                              - ME
 *                              - CE
 *                      example: CSE
 *              Sex:
 *                      type: string
 *                      enum:
 *                              - Male
 *                              - Female
 *                              - Others
 *                      example: Male
 *              StudentStatus:
 *                      type: string
 *                      enum:
 *                              - active
 *                              - graduated
 *                              - suspended
 *                              - dropped
 *                      example: active
 *              TeacherStatus:
 *                      type: string
 *                      enum:
 *                              - active
 *                              - retired
 *                              - resigned
 *                              - terminated
 *                      example: active
 *              AttendanceStatus:
 *                      type: string
 *                      enum:
 *                              - present
 *                              - absent
 *                      default: absent
 *                      example: absent
 *              CourseDetails:
 *                      type: object
 *                      properties:
 *                          _id:
 *                             type: string
 *                          courseName:
 *                             type: string
 *                             example: Nodejs
 *                          teacher:
 *                              $ref: "#/components/schemas/UserPreview"
 *                          createdAt:
 *                              type: string
 *                              format: date-time
 *                          updatedAt:
 *                              type: string
 *                              format: date-time
 *              CoursePreview:
 *                      type: object
 *                      properties:
 *                              _id:
 *                                      type: string
 *                              courseName:
 *                                      type: string
 *                                      example: Nodejs
 *              AttendanceData:
 *                      type: object
 *                      properties:
 *                              student:
 *                                      $ref: "#/components/schemas/UserName"
 *                              status:
 *                                      $ref: "#/components/schemas/AttendanceStatus"
 *              EnrollmentData:
 *                      type: object
 *                      properties:
 *                              _id:
 *                                      type: string
 *                              student:
 *                                      $ref: "#/components/schemas/UserPreview"
 *                              course:
 *                                      $ref: "#/components/schemas/CoursePreview"
 *                              createdAt:
 *                                      type: string
 *                                      format: date-time
 *                              updatedAt:
 *                                      type: string
 *                                      format: date-time
 *              CreateUserRequest:
 *                      type: object
 *                      required:
 *                              - name
 *                              - age
 *                              - sex
 *                      properties:
 *                              name:
 *                                  type: string
 *                                  minLength: 1
 *                                  maxLength: 30
 *                                  example: Deepak
 *                              age:
 *                                  type: integer
 *                                  minimum: 1
 *                                  maximum: 100
 *                                  example: 22
 *                              sex:
 *                                  $ref: "#/components/schemas/Sex"
 *      responses:
 *              Unauthorized:
 *                      description: Authentication failed. The exact error depends on the endpoint.
 *                      content:
 *                              application/json:
 *                                      schema:
 *                                              $ref: "#/components/schemas/ApiError"
 *                                      examples:
 *                                              TokenNotAvailable:
 *                                                      summary: Token not found
 *                                                      value:
 *                                                              success: false
 *                                                              message: Not Authenticated
 *                                                              errors: []
 *                                              TokenExpirationError:
 *                                                      summary: Token Expired
 *                                                      value:
 *                                                              success: false
 *                                                              message: Token expired....Please login
 *                                                              errors: []
 *                                              InvalidCredentials:
 *                                                      summary: Invalid credential (login endpoints)
 *                                                      value:
 *                                                              success: false
 *                                                              message: Invalid credentials
 *                                                              errors: []
 *                                              RefreshTokenRequired:
 *                                                      summary: Refresh Token is required (refresh endpoint)
 *                                                      value:
 *                                                              success: false
 *                                                              message: Refresh Token is required
 *                                                              errors: []
 *                                              InvalidRefreshToken:
 *                                                      summary: Invalid Token
 *                                                      value:
 *                                                              success: false
 *                                                              message: Invalid refresh Token
 *                                                              errors: []
 *              Forbidden:
 *                      description: Forbidden
 *                      content:
 *                              application/json:
 *                                      schema:
 *                                              $ref: "#/components/schemas/ApiError"
 *                                      examples:
 *                                              ForbiddenAccess:
 *                                                      summary: Only certain roles can access
 *                                                      value:
 *                                                              success: false
 *                                                              message: Forbidden
 *                                                              errors: []
 *                                              ForbiddenResourse:
 *                                                      summary: Forbidden
 *                                                      value:
 *                                                              success: false
 *                                                              message: Forbidden, Only certain roles can be accessed
 *                                                              errors: []
 *              NotFound:
 *                      description: User not found
 *                      content:
 *                              application/json:
 *                                      schema:
 *                                              $ref: "#/components/schemas/ApiError"
 *                                      examples:
 *                                              UserNotFound:
 *                                                      summary: Not Found
 *                                                      value:
 *                                                              success: false
 *                                                              message: User not found
 *                                                              errors: []
 *                                              CourseNotFound:
 *                                                      summary: Not Found( course endpoints )
 *                                                      value:
 *                                                              success: false
 *                                                              message: Course not found
 *                                                              errors: []
 *                                              EnrollmentNotFound:
 *                                                      summary: Not Found( enrollment endpoints )
 *                                                      value:
 *                                                              success: false
 *                                                              message: Enrollment not found
 *                                                              errors: []
 *              Conflict:
 *                      description: Conflict - the request conflicts with the current state of the resource.
 *                      content:
 *                              application/json:
 *                                      schema:
 *                                              $ref: "#/components/schemas/ApiError"
 *                                      examples:
 *                                              AlreadyExists:
 *                                                      summary: Already Exists
 *                                                      value:
 *                                                              success: false
 *                                                              message: Already exists
 *                                                              errors: []
 *              BadRequest:
 *                      description: Bad Request by user.
 *                      content:
 *                              application/json:
 *                                      schema:
 *                                              $ref: "#/components/schemas/ApiError"
 *                                      examples:
 *                                              ValidationError:
 *                                                              summary: Validation failed
 *                                                              value:
 *                                                                      success: false
 *                                                                      message: Validation failed( Invalid input )
 *                                                                      errors:
 *                                                                             - field: email
 *                                                                               message: Email is required
 *                                                                             - field: password
 *                                                                               message: Password must contain atleast 8 characters
 *                                              MulterError:
 *                                                              summary: Invalid file upload
 *                                                              value:
 *                                                                      success: false
 *                                                                      message: Only JPG, JPEG and PNG are allowed
 *                                                                      errors: []
 *                                              UploadError:
 *                                                              summary: Failed to upload
 *                                                              value:
 *                                                                      success: false
 *                                                                      message: Failed to upload Pic
 *                                                                      errors: []
 *                                              FailedToDelete:
 *                                                              summary: Failed to delete
 *                                                              value:
 *                                                                      success: false
 *                                                                      message: Failed to delete Profile Pic
 *                                                                      errors: []
 *              ServerError:
 *                      description: Server error
 *                      content:
 *                              application/json:
 *                                      schema:
 *                                              $ref: "#/components/schemas/ApiError"
 *                                      examples:
 *                                              InternalServerError:
 *                                                      summary: Server Error
 *                                                      value:
 *                                                              success: false
 *                                                              message: Internal server error
 *                                                              errors: []
 *      parameters:
 *              ResourceId:
 *                      name: id
 *                      in: path
 *                      required: true
 *                      description: Resource Id
 *                      schema:
 *                              type: string
 *              Page:
 *                      name: page
 *                      in: query
 *                      description: Page number
 *                      required: false
 *                      schema:
 *                            type: integer
 *                            minimum: 1
 *                            default: 1
 *              Limit:
 *                      name: limit
 *                      in: query
 *                      description: Number of users per page
 *                      required: false
 *                      schema:
 *                            type: integer
 *                            minimum: 1
 *                            default: 3
 *              Search:
 *                      name: search
 *                      in: query
 *                      description: Search users by name or courseName(in course endpoints)
 *                      required: false
 *                      schema:
 *                            type: string
 *                            example: deepak
 *              Sort:
 *                      name: sort
 *                      in: query
 *                      description: Sort the users according to field
 *                      required: false
 *                      schema:
 *                            type: string
 *                            enum: [name,-name,age,-age,createdAt,-createdAt]
 *                            default: -createdAt
 *              AgeGte:
 *                      name: age[gte]
 *                      in: query
 *                      description: Filter the users whose age is greater than or equal to the specified value
 *                      required: false
 *                      schema:
 *                            type: integer
 *                            minimum: 1
 *                            example: 22
 *              AgeLte:
 *                      name: age[lte]
 *                      in: query
 *                      description: Filter the users whose age is less than or equal to the specified value
 *                      required: false
 *                      schema:
 *                            type: integer
 *                            minimum: 1
 *                            example: 26
 *              AgeLt:
 *                      name: age[lt]
 *                      in: query
 *                      description: Filter the users whose age is less than the specified value
 *                      required: false
 *                      schema:
 *                            type: integer
 *                            minimum: 1
 *                            example: 26
 *              AgeGt:
 *                      name: age[gt]
 *                      in: query
 *                      description: Filter the users whose age is greater than the specified value
 *                      required: false
 *                      schema:
 *                            type: integer
 *                            minimum: 1
 *                            example: 22
 *      requestBodies:
 *              CreateUser:
 *                      required: true
 *                      content:
 *                              application/json:
 *                                      schema:
 *                                            $ref: "#/components/schemas/CreateUserRequest"
 */


/**
 * @swagger
 * /api/users/register:
 *      post:
 *              tags:
 *                      - Authentication
 *              summary: Register user
 *              description: |
 *                      Registers a new user account with an optional profile image.
 *                      The password is securely hashed before storing the user.
 *              requestBody:
 *                      required: true
 *                      content:
 *                              multipart/form-data:
 *                                      schema:
 *                                              type: object
 *                                              required:
 *                                                      - name
 *                                                      - age
 *                                                      - sex
 *                                                      - email
 *                                                      - password
 *                                              properties:
 *                                                      name:
 *                                                              type: string
 *                                                              minLength: 1
 *                                                              maxLength: 30
 *                                                              example: Deepak
 *                                                      age:
 *                                                              type: integer
 *                                                              minimum: 1
 *                                                              maximum: 100
 *                                                              example: 22
 *                                                      sex:
 *                                                              type: string
 *                                                              enum:
 *                                                                      - Male
 *                                                                      - Female
 *                                                                      - Others
 *                                                              example: Male
 *                                                      email:
 *                                                              type: string
 *                                                              format: email
 *                                                              example: user@example.com
 *                                                      password:
 *                                                              type: string
 *                                                              minLength: 8
 *                                                              pattern: '^\S+$'
 *                                                              example: dummy123@
 *                                                      image:
 *                                                              type: string
 *                                                              format: binary
 *              responses:
 *                      201:
 *                              description: User registered successfully
 *                              content:
 *                                      application/json:
 *                                              schema:
 *                                                      $ref: "#/components/schemas/UserResponse"
 *                      409:
 *                              $ref: "#/components/responses/Conflict"
 *                      400:
 *                              $ref: "#/components/responses/BadRequest"
 *                      500:
 *                              $ref: "#/components/responses/ServerError"
 */
router.post("/register",registerLimiter,upload.single("image"),validator(registerSchema),register);
/**
 * @swagger 
 * /api/users/login:
 *      post:
 *              tags:
 *                      - Authentication
 *              summary: Login user
 *              description: |
 *                      Authenticates a registered user using email and password.
 *                      Returns access and refresh tokens as cookies and in the response body.
 *              requestBody:
 *                      required: true
 *                      content: 
 *                              application/json:
 *                                      schema:
 *                                          type: object
 *                                          required:
 *                                              - email
 *                                              - password
 *                                          properties:
 *                                              email:
 *                                                      type: string
 *                                                      format: email
 *                                                      example: deepak@gmail.com
 *                                              password:
 *                                                      type: string
 *                                                      minLength: 8
 *                                                      example: deepak123@
 *              responses:
 *                    200:
 *                      description: Logged in successfully
 *                      content:
 *                              application/json:
 *                                      schema:
 *                                          type: object
 *                                          properties:
 *                                              statusCode:
 *                                                type: integer
 *                                                example: 200
 *                                              data:
 *                                                      type: object
 *                                                      properties:
 *                                                              user:
 *                                                                      $ref: "#/components/schemas/User"
 *                                                              accessToken:
 *                                                                      type: string
 *                                                                      example: access-token
 *                                                              refreshToken:
 *                                                                      type: string
 *                                                                      example: refresh-token
 *                                              success:
 *                                                   type: boolean
 *                                                   example: true
 *                                              message:
 *                                                   type: string
 *                                                   example: Logged in successfully
 *                    404:
 *                       $ref: "#/components/responses/NotFound"
 *                    401:
 *                       description: Invalid credentials
 *                       content:
 *                              application/json:
 *                                    schema:
 *                                       $ref: "#/components/schemas/ApiError"
 *                    400:
 *                       $ref: "#/components/responses/BadRequest"
 *                    500:
 *                       $ref: "#/components/responses/ServerError"
*/
router.post("/login",loginLimiter,validator(loginSchema),login);
/**
 * @swagger
 * /api/users/logout/:
 *      post:
 *              tags:
 *                      - Authentication
 *              summary: Logout User
 *              security:
 *                      - bearerAuth: []
 *              description: |
 *                      Users can logout (if they are logged in)
 *                      **Authentication**: JWT
 *              responses:
 *                      200:
 *                              description: Logged Out
 *                              content:
 *                                      application/json:
 *                                              schema:
 *                                                 type: object
 *                                                 properties:
 *                                                      statusCode:
 *                                                              type: integer
 *                                                              example: 200
 *                                                      data:
 *                                                              type: object
 *                                                              example: {}
 *                                                      message:
 *                                                              type: string
 *                                                              example: User logged out successfully
 *                                                      success:
 *                                                              type: boolean
 *                                                              example: true
 *                      401:
 *                              $ref: "#/components/responses/Unauthorized"
 *                      500:
 *                              $ref: "#/components/responses/ServerError"
 */
router.post("/logout",auth,logout);
/**
 * @swagger
 * /api/users/refreshToken/:
 *      post:
 *              tags:
 *                      - Authentication
 *              summary: Rotate Token
 *              description: Rotates accessToken for user after it expires mid session. So, that user don't have to login again
 *              responses:
 *                      200:
 *                              description: Token refreshed
 *                              content:
 *                                      application/json:
 *                                              schema:
 *                                                      type: object
 *                                                      properties:
 *                                                              statusCode:
 *                                                                      type: integer
 *                                                                      example: 200
 *                                                              data:
 *                                                                      type: object
 *                                                                      properties:
 *                                                                              accessToken:
 *                                                                                      type: string
 *                                                                                      example: access-token
 *                                                                              refreshToken:
 *                                                                                      type: string
 *                                                                                      example: refresh-Token
 *                                                              message:
 *                                                                      type: string
 *                                                                      example: Token refreshed successfully
 *                                                              success:
 *                                                                      type: boolean
 *                                                                      example: true
 *                      401:
 *                              $ref: "#/components/responses/Unauthorized"
 *                      500:
 *                              $ref: "#/components/responses/ServerError"
 */
router.post("/refreshToken",refreshLimiter,rotateToken);
/**
 * @swagger
 * /api/users/:
 *      get:
 *              tags:
 *                      - Users
 *              summary: Get all users
 *              description: |
 *                      Retrieves a list of users with optional query-based filtering, pagination, or sorting.
 *                      The request query parameters are validated before processing.
 *              parameters:
 *                      - $ref: "#/components/parameters/Page"
 *                      - $ref: "#/components/parameters/Limit"
 *                      - $ref: "#/components/parameters/Search"
 *                      - $ref: "#/components/parameters/Sort"
 *                      - $ref: "#/components/parameters/AgeGte"
 *                      - $ref: "#/components/parameters/AgeLte"
 *                      - $ref: "#/components/parameters/AgeLt"
 *                      - $ref: "#/components/parameters/AgeGt"
 *              responses:
 *                      200:
 *                              description: Fetching all users
 *                              content:
 *                                      application/json:
 *                                              schema:
 *                                                      type: object
 *                                                      properties:
 *                                                              statusCode:
 *                                                                      type: integer
 *                                                                      example: 200
 *                                                              data:
 *                                                                      type: array
 *                                                                      items:
 *                                                                              $ref: "#/components/schemas/User"
 *                                                              message:
 *                                                                      type: string
 *                                                                      example: Users fetched successfully
 *                                                              success:
 *                                                                      type: boolean
 *                                                                      example: true
 *                      400:
 *                              $ref: "#/components/responses/BadRequest"
 *                      500:
 *                              $ref: "#/components/responses/ServerError"
 */
router.get("/",validator(querySchema),getAllUsers);
/**
 * @swagger
 * /api/users/me/:
 *      patch:
 *              tags:
 *                      - Profile
 *              summary: Update Profile
 *              security:
 *                      - bearerAuth: []
 *              description: |
 *                  **Authentication**: JWT
 *              requestBody:
 *                      required: true
 *                      content:
 *                              application/json:
 *                                      schema:
 *                                              type: object
 *                                              required:
 *                                                      - name
 *                                                      - age
 *                                                      - sex
 *                                                      - email
 *                                              properties:
 *                                                      name:
 *                                                              type: string
 *                                                              minLength: 1
 *                                                              maxLength: 30
 *                                                              example: Deepak
 *                                                      age:
 *                                                              type: integer
 *                                                              minimum: 1
 *                                                              maximum: 100
 *                                                      sex:
 *                                                              $ref: "#/components/schemas/Sex"
 *                                                      email:
 *                                                              type: string
 *                                                              format: email
 *                                                              example: user@example.com
 *              responses:
 *                      200:
 *                              description: Profile updated successfully
 *                              content:
 *                                      application/json:
 *                                          schema:
 *                                              $ref: "#/components/schemas/UserResponse"
 *                      401:
 *                              $ref: "#/components/responses/Unauthorized"
 *                      404:
 *                              $ref: "#/components/responses/NotFound"
 *                      400:
 *                              $ref: "#/components/responses/BadRequest"
 *                      500:
 *                              $ref: "#/components/responses/ServerError"
 */
router.patch("/me",auth,validator(updateInfoSchema),updateProfile);
/**
 * @swagger
 * /api/users/me/avatar/:
 *      patch:
 *              tags:
 *                      - Profile
 *              summary: Update Profile Pic
 *              security:
 *                      - bearerAuth: []
 *              description: |
 *                 User can update his profile pic
 *                 **Authentication**: JWT
 *              requestBody:
 *                      required: true
 *                      content:
 *                              multipart/form-data:
 *                                      schema:
 *                                              type: object
 *                                              required:
 *                                                      - image
 *                                              properties:
 *                                                      image:
 *                                                              type: string
 *                                                              format: binary
 *              responses:
 *                      200:
 *                              description: Profile Pic updated successfully
 *                              content:
 *                                      application/json:
 *                                              schema:
 *                                                      type: object
 *                                                      properties:
 *                                                              statusCode:
 *                                                                      type: integer
 *                                                                      example: 200
 *                                                              data:
 *                                                                      type: object
 *                                                                      example: {}
 *                                                              message:
 *                                                                      type: string
 *                                                                      example: Profile Pic updated successfully
 *                                                              success:
 *                                                                      type: boolean
 *                                                                      example: true
 *                      404:
 *                              $ref: "#/components/responses/NotFound"
 *                      401:
 *                              $ref: "#/components/responses/Unauthorized"
 *                      400:
 *                              $ref: "#/components/responses/BadRequest"
 *                      500:
 *                              $ref: "#/components/responses/ServerError"                       
 */
router.patch("/me/avatar",auth,upload.single("image"),updateProfilePic);
/**
 * @swagger
 * /api/users/me/avatar/:
 *      delete:
 *              tags:
 *                      - Profile
 *              summary: Delete Profile Pic
 *              security:
 *                      - bearerAuth: []
 *              description: |
 *                 User can delete his profile pic
 *                 **Authentication**: JWT
 *              responses:
 *                      200:
 *                              description: Deleted profile pic
 *                              content:
 *                                      application/json:
 *                                              schema:
 *                                                      $ref: "#/components/schemas/UserInfo"
 *                      404:
 *                              $ref: "#/components/responses/NotFound"
 *                      401:
 *                              $ref: "#/components/responses/Unauthorized"
 *                      400:
 *                              $ref: "#/components/responses/BadRequest"
 *                      500:
 *                              $ref: "#/components/responses/ServerError"                     
 */
router.delete("/me/avatar",auth,deleteProfilePic);
/**
 * @swagger
 * /api/users/change-password/:
 *      patch:
 *              tags:
 *                      - Authentication
 *              summary: Change Password
 *              security:
 *                      - bearerAuth: []
 *              description: |
 *                      User can change his password
 *                      **Authentication**: JWT
 *              requestBody:
 *                      required: true
 *                      content:
 *                              application/json:
 *                                      schema:
 *                                              type: object
 *                                              required:
 *                                                      - oldPassword
 *                                                      - newPassword
 *                                              properties:
 *                                                      oldPassword:
 *                                                              type: string
 *                                                              example: dummy123@
 *                                                      newPassword:
 *                                                              type: string
 *                                                              minLength: 8
 *                                                              pattern: '^\S+$'
 *                                                              example: dummy123@
 *              responses:
 *                      200:
 *                              description: Password changed successfully
 *                              content:
 *                                      application/json:
 *                                              schema:
 *                                                      type: object
 *                                                      properties:
 *                                                              statusCode:
 *                                                                      type: integer
 *                                                                      example: 200
 *                                                              data:
 *                                                                      type: object
 *                                                                      example: {}
 *                                                              message:
 *                                                                      type: string
 *                                                                      example: Password updated successfully
 *                                                              success:
 *                                                                      type: boolean
 *                                                                      example: true
 *                      404:
 *                              $ref: "#/components/responses/NotFound"
 *                      401:
 *                              $ref: "#/components/responses/Unauthorized"
 *                      400:
 *                              $ref: "#/components/responses/BadRequest"
 *                      500:
 *                              $ref: "#/components/responses/ServerError"
 */
router.patch("/change-password",auth,validator(changePasswordSchema),changePassword);
/**
 * @swagger
 * /api/users/student-profile/:
 *      get:
 *              tags:
 *                      - Profile
 *              summary: Get Profile
 *              description: |
 *                      Students can see their profile
 *                      **Authentication**: JWT
 *                      **Authorization**: Only STUDENT can access this endpoint
 *              security:
 *                      - bearerAuth: []
 *              responses:
 *                      200:
 *                              description: Student can view their profile
 *                              content:
 *                                      application/json:
 *                                              schema:
 *                                                      $ref: "#/components/schemas/StudentProfile"
 *                      401:
 *                              $ref: "#/components/responses/Unauthorized"
 *                      404:
 *                              $ref: "#/components/responses/NotFound"
 *                      500:
 *                              $ref: "#/components/responses/ServerError"
 */
router.get("/student-profile",auth,restrictTo("student"),studentProfile);
/**
 * @swagger
 * /api/users/teacher-profile/:
 *      get:
 *              tags:
 *                      - Profile
 *              summary: Get Profile
 *              description: |
 *                      Teachers can see their profile
 *                      **Authentication**: JWT
 *                      **Authorization**: Only TEACHER can access this endpoint
 *              security:
 *                      - bearerAuth: []
 *              responses:
 *                      200:
 *                              description: Teacher can view their profile
 *                              content:
 *                                      application/json:
 *                                              schema:
 *                                                      $ref: "#/components/schemas/TeacherProfile"
 *                      401:
 *                              $ref: "#/components/responses/Unauthorized"
 *                      404:
 *                              $ref: "#/components/responses/NotFound"
 *                      500:
 *                              $ref: "#/components/responses/ServerError"
 */
router.get("/teacher-profile",auth,restrictTo("teacher"),teacherProfile);

module.exports=router;