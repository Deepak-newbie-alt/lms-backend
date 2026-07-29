const mongoose=require("mongoose");
const dotenv=require("dotenv").config();
const cloudinary=require("cloudinary").v2;
const {redisConnect}=require("./config/redisClient");
const {connectDB}=require("./config/db");

const app=require("./app");


async function startServer() {
    await connectDB();
    await redisConnect();

    app.listen(process.env.PORT || 5000, () => {
        console.log("Server is running...");
    });
}

startServer();