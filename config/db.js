require("dotenv").config();
const mongoose=require("mongoose");

console.log(process.env.NODE_ENV);

async function connectDB() {
  const dbName=process.env.NODE_ENV==="test"?"lms_testing":"test";
  console.log(dbName);
  try {
    await mongoose.connect(process.env.MONGO_URI,{dbName});
    console.log("Database connected");
  } catch (err) {
    console.error(err);
    throw err;
  }
}

module.exports={connectDB};