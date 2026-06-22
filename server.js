const mongoose=require("mongoose");
const dotenv=require("dotenv").config();
const cloudinary=require("cloudinary").v2;
// const redisClient=require("./config/redisClient");

const app=require("./app");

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