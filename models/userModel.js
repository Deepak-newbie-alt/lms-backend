const mongoose=require("mongoose");
const jwt=require("jsonwebtoken");

const userSchema=new mongoose.Schema({
    name:{type:String,trim:true,required:[true,"Name is required"]},
    age:{type:Number,min:[1,"Please enter a valid age"],required:[true,"Age is required"]},
    sex:{type:String,enum:{values:["Male","Female","Others"],message:"Invalid gender"},required:[true,"Sex is required"]},
    email:{type:String,required:[true,"E-mail is required"],lowercase:true,trim:true,match:[/^[^\s@]+@[^\s@]+\.[^\s@]+$/,"Please provide a valid email"],unique:true},
    password:{type:String,required:[true,"Password is required"],select:false},
    image:{
        url:String,
        publicId:String
    },
    role:{type:String,enum:{values:["student","admin","teacher"],message:"Invalid Role"},default:"student",immutable:true},
    refreshToken:{type:String}
},{timestamps:true})

userSchema.methods.generateAccessToken=function() {
    const accessToken=jwt.sign(
        {id:this._id},
        process.env.ACCESS_TOKEN_SECRET,
        {expiresIn:'15m'}
    )
    if(!accessToken){
        throw new Error("Error while creating token");
    }
    return accessToken;
}

userSchema.methods.generateRefreshToken=function() {
    const refreshToken=jwt.sign(
        {id:this._id},
        process.env.REFRESH_TOKEN_SECRET,
        {expiresIn:'7d'}
    )
    if(!refreshToken){
        throw new Error("Error while creating token");
    }
    return refreshToken;
}

module.exports=mongoose.model("User",userSchema);