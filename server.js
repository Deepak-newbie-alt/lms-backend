const express=require("express");
const mongoose=require("mongoose");
const dotenv=require("dotenv").config();
const helmet=require("helmet");
//Routes
const userRoutes=require("./routes/userRoutes");
const adminRoutes=require("./routes/adminRoutes");
const courseRoutes=require("./routes/courseRoutes");
const enrollmentRoutes=require("./routes/enrollmentRoutes");

const cloudinary=require("cloudinary").v2;

//Middlewares
const {errorHandler}=require("./middlewares/errorMiddleware");
const cookieParser = require("cookie-parser");


const app=express();

app.use(helmet());
app.use(cookieParser());
app.use(express.json({limit:"20kb"}));

app.use('/api/users',userRoutes);
app.use('/api/admin',adminRoutes);
app.use("/api/courses",courseRoutes);
app.use("/api/enrollment",enrollmentRoutes);

app.use(errorHandler);

mongoose.connect(process.env.MONGO_URI)
.then(()=>{
    console.log("Database connected");
    app.listen(process.env.PORT || 5000,()=>{
    console.log("Server is running...");
    })
})
.catch((err)=>{
    console.log(err);
    process.exit(1);
});