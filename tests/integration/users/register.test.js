jest.mock("../../../services/cloudinary.js",()=>({
  uploadOnCloudinary:jest.fn().mockResolvedValue({
    secure_url: "https://fake.com/avatar.jpg",
    public_id: "avatar123"
  })
}))


const path = require("path");
const request = require("supertest");
const app=require("../../../app");
const { uploadOnCloudinary } = require("../../../services/cloudinary");

it("should create a new user without image", async () => {
  const res = await request(app)
    .post("/api/users/register")
    .field("name", "User")
    .field("age", "23")
    .field("sex", "Male")
    .field("email", `user${Date.now()}@example.com`)
    .field("password", "user123@")

  expect(res.statusCode).toBe(201);
  expect(res.body.data.name).toBe("User");
  expect(res.body.data.age).toBe(23);
});

it("should create a new user with image", async () => {
  const res = await request(app)
    .post("/api/users/register")
    .field("name", "User")
    .field("age", "23")
    .field("sex", "Male")
    .field("email", `user${Date.now()}@example.com`)
    .field("password", "user123@")
    .attach("image",path.join(__dirname,"./../../fixtures/avatar.jpg"));

  expect(res.statusCode).toBe(201);
  expect(res.body.data.name).toBe("User");
  expect(res.body.data.age).toBe(23);
  expect(res.body.data.image.url).toBe("https://fake.com/avatar.jpg");
  expect(res.body.data.image.publicId).toBe("avatar123");
  expect(uploadOnCloudinary).toHaveBeenCalledTimes(1);
  expect(uploadOnCloudinary).toHaveBeenCalledWith(expect.any(String));
});

it("should throw error since user is already registered", async () => {
  const email = `user${Date.now()}@example.com`;

  await request(app)
    .post("/api/users/register")
    .field("name", "Deepak")
    .field("age", "22")
    .field("sex", "Male")
    .field("email", email)
    .field("password", "deepak123@")
    .attach("image",path.join(__dirname,"./../../fixtures/avatar.jpg"));

  const res = await request(app)
    .post("/api/users/register")
    .field("name", "Deepak")
    .field("age", "22")
    .field("sex", "Male")
    .field("email", email)
    .field("password", "deepak123@")
    .attach("image",path.join(__dirname,"./../../fixtures/avatar.jpg"));

  expect(res.statusCode).toBe(409);
  expect(res.body.message).toBe("User already registered");
});

it("should throw error Validation error", async () => {
  const res = await request(app)
    .post("/api/users/register")
    .field("name", "Deepak")
    .field("age", "22")
    .field("sex", "Alien")
    .field("email", `user${Date.now()}@example.com`)
    .field("password", "user123@")
    .attach("image",path.join(__dirname,"./../../fixtures/avatar.jpg"));

  expect(res.statusCode).toBe(400);
  expect(res.body.message).toBe("Validation failed");
});

