const { default: mongoose } = require("mongoose");
const Counter=require("../models/counterModel");

const getNextSequence=async(user)=>{
    const counter=await Counter.findOneAndUpdate(
        {user},
        {
            $inc:{
                seq:1
            }
        },
        {
            new:true,
            upsert:true
        }
    )

    return counter.seq;
}

module.exports={getNextSequence};