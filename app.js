const express=require("express");
const helmet=require("helmet");
const swaggerUi=require("swagger-ui-express");
const swaggerSpec=require("./config/swagger");

const {errorHandler}=require("./middlewares/errorMiddleware");

const app=express();

const userRoutes=require("./routes/userRoutes");
const adminRoutes=require("./routes/adminRoutes");
const courseRoutes=require("./routes/courseRoutes");
const enrollmentRoutes=require("./routes/enrollmentRoutes");
const assignmentRoutes=require("./routes/assignmentRoutes");
const submissionRoutes=require("./routes/submissionRoutes");
const attendanceRoutes=require("./routes/attendanceRoutes");

const cookieParser = require("cookie-parser");

app.use(helmet());
app.use(cookieParser());
app.use(express.json({limit:"20kb"}));

app.use('/api/users',userRoutes);
app.use('/api/admin',adminRoutes);
app.use("/api/courses",courseRoutes);
app.use("/api/enrollments",enrollmentRoutes);
app.use("/api/assignments",assignmentRoutes);
app.use("/api/submissions",submissionRoutes);
app.use("/api/attendance",attendanceRoutes);

app.use("/api-docs",swaggerUi.serve,swaggerUi.setup(swaggerSpec))

app.use(errorHandler);

module.exports=app;