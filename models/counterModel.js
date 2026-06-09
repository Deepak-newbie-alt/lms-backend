const mongoose=require("mongoose");

const counterSchema=new mongoose.Schema({
    user:{
        type:String,
        require:true
    },
    seq:{
        type:Number,
        default:0
    }
},{timestamps:true})

module.exports=mongoose.model("Counter",counterSchema);