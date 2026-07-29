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

const {registerUserWithImage, registerUser}=require("../../helpers/authentication/registerUser");
const cloudinary = require("cloudinary").v2;

const request=require("supertest");
const app=require("../../../app");
const User=require("../../../models/userModel");

const loginUser = require("../../helpers/authentication/loginUser");

async function deleteProfilePic(token){
  return request(app)
  .delete("/api/users/me/avatar")
  .set("Authorization",`Bearer ${token}`)
}


describe("DELETE /me/avatar",()=>{
    it("Should delete the profile pic successfully",async ()=>{
        const email=`user${Date.now()}@example.com`;
        const registerRes=await registerUserWithImage(email);
        expect(registerRes.statusCode).toBe(201);

        const loginRes=await loginUser(email,"user123@");
        expect(loginRes.statusCode).toBe(200);
        expect(typeof loginRes.body.data.accessToken).toBe("string");

        const token=loginRes.body.data.accessToken;

        const res=await deleteProfilePic(token);
        expect(res.statusCode).toBe(200);
        expect(res.body.data.image).toBe(undefined);
        expect(cloudinary.uploader.destroy).toHaveBeenCalledTimes(1);
        expect(cloudinary.uploader.destroy).toHaveBeenCalledWith(expect.any(String));
    })

    it("Should delete profile pic from DB",async()=>{
      cloudinary.uploader.destroy.mockResolvedValueOnce({
        result: "not found"
      })

      const email=`user${Date.now()}@example.com`;
      const registerRes=await registerUserWithImage(email);

      expect(registerRes.statusCode).toBe(201);

      const loginRes=await loginUser(email,"user123@");
      expect(loginRes.statusCode).toBe(200);
      expect(typeof loginRes.body.data.accessToken).toBe("string");

      const token=loginRes.body.data.accessToken;

      const res=await deleteProfilePic(token);
      expect(cloudinary.uploader.destroy).toHaveBeenCalledTimes(1);
      expect(res.statusCode).toBe(200);
    })
    it("Can't find the profile pic",async()=>{
      const email=`user${Date.now()}@example.com`;
      const registerRes=await registerUser(email);
      expect(registerRes.statusCode).toBe(201);

      const loginRes=await loginUser(email,"user123@");
      expect(loginRes.statusCode).toBe(200);
      expect(typeof loginRes.body.data.accessToken).toBe("string");

      const token=loginRes.body.data.accessToken;

      const res=await deleteProfilePic(token);

      expect(res.statusCode).toBe(404);
      const user=await User.findById(loginRes.body.data.user._id);

      expect(user.image.publicId).toBe(undefined);
    })
})