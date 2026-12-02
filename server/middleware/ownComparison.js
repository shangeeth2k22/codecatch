import mongoose from "mongoose";
import Comparison from "../models/Comparison.js";

//is this comparison YOURS?

export async function ownComparison(req,res,next){
    try{
        const { id } = req.params;

        if(!mongoose.isValidObjectId(id)){
            return res.status(404).json({ message : "Comparison not found"});
        }

        const comparison = await Comparison.findOne({_id : id , owner : req.user._id});
        if(!comparison){
            return res.status(404).json({message :"Comparison not found"})
        }

        req.comparison = comparison;
        next();
    }
    catch(err){
        next(err);
    }
}