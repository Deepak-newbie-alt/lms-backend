jest.mock("../../../services/cloudinary.js",()=>({
    uploadOnCloudinary: jest.fn().mockResolvedValue({
        secure_url: "https://fake.com/newAvatar.jpg",
        public_id: "newAvatar123"
    })
}));

jest.mock("cloudinary", () => ({
  v2: {
    config: jest.fn(),
    uploader: {
      destroy: jest.fn().mockResolvedValue({
        result: "ok",
      }),
    },
  },
}));

const request=require("supertest");
const app=require("../../../app");
const { uploadOnCloudinary } = require("../../../services/cloudinary");
const { registerUserWithImage } = require("../../helpers/authentication/registerUser");
const loginUser = require("../../helpers/authentication/loginUser");
const User=require("../../../models/userModel");

const cloudinary=require("cloudinary").v2;
const path = require("path");

describe("PATCH /me/avatar",()=>{
    it("should update profile pic successfully",async()=>{
        const email=`user${Date.now()}@example.com`;
        const registerRes=await registerUserWithImage(email);
        expect(registerRes.statusCode).toBe(201);

        const loginRes=await loginUser(email,"user123@");
        expect(loginRes.statusCode).toBe(200);
        expect(typeof loginRes.body.data.accessToken).toBe("string");
        const oldPublicId=loginRes.body.data.user.image.publicId;
        const token=loginRes.body.data.accessToken;

        jest.clearAllMocks();

        const res=await request(app)
                        .patch("/api/users/me/avatar")
                        .set("Authorization",`Bearer ${token}`)
                        .attach("image",path.join(__dirname,"../../fixtures/avatar.jpg"))
                        
        expect(res.statusCode).toBe(200);
        expect(res.body.data).toStrictEqual({});
        expect(uploadOnCloudinary).toHaveBeenCalledTimes(1);
        expect(cloudinary.uploader.destroy).toHaveBeenCalledTimes(1);
        expect(cloudinary.uploader.destroy).toHaveBeenCalledWith(oldPublicId);
    })
    it("should fail since image not provided to update",async()=>{
        const email=`user${Date.now()}@example.com`;
        const registerRes=await registerUserWithImage(email);
        expect(registerRes.statusCode).toBe(201);

        const loginRes=await loginUser(email,"user123@");
        expect(loginRes.statusCode).toBe(200);
        expect(typeof loginRes.body.data.accessToken).toBe("string");

        const token=loginRes.body.data.accessToken;

        const res=await request(app)
                        .patch("/api/users/me/avatar")
                        .set("Authorization",`Bearer ${token}`)
        
        expect(res.statusCode).toBe(400);
        expect(res.body.message).toBe("Image is required");
    })
    it("should fail since user not found",async()=>{
        const email=`user${Date.now()}@example.com`;
        const registerRes=await registerUserWithImage(email);
        expect(registerRes.statusCode).toBe(201);

        const loginRes=await loginUser(email,"user123@");
        expect(loginRes.statusCode).toBe(200);
        expect(typeof loginRes.body.data.accessToken).toBe("string");

        const token=loginRes.body.data.accessToken;
        const userId=loginRes.body.data.user._id;

        await User.findByIdAndDelete(userId);

        const res=await request(app)
                        .patch("/api/users/me/avatar")
                        .set("Authorization",`Bearer ${token}`)
                        .attach("image",path.join(__dirname,"../../fixtures/avatar.jpg"))

        expect(res.statusCode).toBe(404);
        expect(res.body.message).toBe("User not found");
    })
    it("should fail cloudinary throws",async()=>{
        const email=`user${Date.now()}@example.com`;
        const registerRes=await registerUserWithImage(email);
        expect(registerRes.statusCode).toBe(201);

        const loginRes=await loginUser(email,"user123@");
        expect(loginRes.statusCode).toBe(200);
        expect(typeof loginRes.body.data.accessToken).toBe("string");
        const token=loginRes.body.data.accessToken;

        jest.clearAllMocks();
        uploadOnCloudinary.mockResolvedValueOnce(null);

        const res=await request(app)
                        .patch("/api/users/me/avatar")
                        .set("Authorization",`Bearer ${token}`)
                        .attach("image",path.join(__dirname,"../../fixtures/avatar.jpg"))
                        
        expect(res.statusCode).toBe(400);
        expect(uploadOnCloudinary).toHaveBeenCalledTimes(1);
    })
    it("should fail since DB throws",async()=>{
        const email=`user${Date.now()}@example.com`;
        const registerRes=await registerUserWithImage(email);
        expect(registerRes.statusCode).toBe(201);

        const loginRes=await loginUser(email,"user123@");
        expect(loginRes.statusCode).toBe(200);
        expect(typeof loginRes.body.data.accessToken).toBe("string");
        const token=loginRes.body.data.accessToken;

        jest.clearAllMocks();

        jest.spyOn(User,"findByIdAndUpdate").mockRejectedValueOnce(new Error("DB failed"));

        const res=await request(app)
                        .patch("/api/users/me/avatar")
                        .set("Authorization",`Bearer ${token}`)
                        .attach("image",path.join(__dirname,"../../fixtures/avatar.jpg"))
                        
        expect(res.statusCode).toBe(400);
        expect(uploadOnCloudinary).toHaveBeenCalledTimes(1);
        expect(cloudinary.uploader.destroy).toHaveBeenCalledTimes(1);
        expect(cloudinary.uploader.destroy).toHaveBeenCalledWith("newAvatar123");
    })
})