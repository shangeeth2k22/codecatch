import mongoose from "mongoose";
import Pair from "../models/Pair.js";
import Comparison from "../models/Comparison.js";
import CodeFile from "../models/CodeFile.js";
import { getPrints, getStarterSet } from "../similarity/engine.js";
import { matchBlocks } from "../similarity/compare.js";

// GET /api/pairs/:id
export const getPair = async (req , res , next) => {
    try{
        const { id } = req.params;

        // Is it a real MongoDB id?
        if(!mongoose.isValidObjectId(id)){
            return res.status(404).json({message : "Pair not found"});
        }

        // Find the pair
        const pair = await Pair.findById(id).lean();
        if(!pair){
            return res.status(404).json({message : "Pair not found"});
        }

        //Is its comparison YOURS?
        const comparison = await Comparison.findOne({_id : pair.comparison , owner : req.user._id }).lean();
        if(!comparison){
            return res.status(404).json({message : "Pair not found"});
        }

        //Get both files (name + code)
        const fileA = await CodeFile.findById(pair.fileA).select("label code").lean();
        const fileB = await CodeFile.findById(pair.fileB).select("label code").lean();
        if(!fileA || !fileB){
            return res.status(404).json({message : "Pair not found"});
        }

        //Which lines match?
        const language = comparison.language;
        const starter = getStarterSet(comparison.starterCode , language);
        const blocks = matchBlocks(
            getPrints(fileA.code , language),
            getPrints(fileB.code , language),
            starter
        );

        res.json({
            id : pair._id,
            score : pair.score,
            threshold : comparison.threshold,
            language,
            comparison : { id : comparison._id , name : comparison.name},
            a : { label : fileA.label , code : fileA.code},
            b : { label : fileB.label , code : fileB.code},
            blocks
        });
    }
    catch(err){
        next(err);
    }
}