const User=require("../../../models/userModel");
const bcrypt=require("bcrypt");

async function createAdmin(){
    const hashedPassword=await bcrypt.hash("admin123@",10);

    await User.create({
        name:"Admin",
        age:30,
        sex:"Male",
        email:"admin@university.in",
        password:hashedPassword,
        role: "admin"
    })
}

module.exports={createAdmin};