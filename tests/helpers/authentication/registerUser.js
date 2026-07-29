jest.mock("../../../services/cloudinary.js",()=>({
  uploadOnCloudinary:jest.fn().mockResolvedValue({
    secure_url: "https://fake.com/avatar.jpg",
    public_id: "avatar123"
  })
}))

const request=require("supertest");
const app=require("../../../app");
const path = require("path");

const {uploadOnCloudinary}=require("../../../services/cloudinary");

async function registerUser(email){
    return request(app)
    .post("/api/users/register")
    .field("name","User")
    .field("age", "30")
    .field("sex", "Male")
    .field("email", email)
    .field("password","user123@");
}

async function registerUserWithImage(email){
    return request(app)
    .post("/api/users/register")
    .field("name","User")
    .field("age", "30")
    .field("sex", "Male")
    .field("email", email)
    .field("password","user123@")
    .attach("image",path.join(__dirname,"./../../fixtures/avatar.jpg"));
}

module.exports={registerUser,registerUserWithImage};