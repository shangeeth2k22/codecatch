import Comparison from "../models/Comparison.js";
import CodeFile from "../models/CodeFile.js";
import { readUploads } from "../services/unzip.js";
import { addLabels } from "../services/labels.js";
import Pair from "../models/Pair.js";

const ONE_HOUR = 60*60*1000;

//POST /api/comparisons/upload
export const uploadFiles = async (req,res,next) => {
    try{
        //Open the ZIP / files, skip non-code files, check the limits
        const { language , files , skipped} = readUploads(req.files);

        //Give each file its label (Kamal, Nimal, main.cpp (1) ...)
        const labelled = addLabels(files);

        //Save the draft comparison (auto-deleted after 1 hour)
        const expiresAt = new Date(Date.now() + ONE_HOUR);
        const comparison = await Comparison.create({
            owner : req.user._id,
            language,
            fileCount : labelled.length,
            skipped,
            expiresAt
        });

        //Save all its files in one go
        await CodeFile.insertMany(
            labelled.map((f) => ({
                comparison : comparison._id,
                label : f.label,
                path : f.path,
                code : f.code,
                lineCount: f.code.split("\n").length,
                expiresAt,
            }))
        );

        res.status(201).json({
            id : comparison._id,
            language,
            fileCount : labelled.length,
            skipped
        });
    }
    catch(err){
        next(err); // our httpError (400/413) or a database error → errorHandler
    }
}

// DELETE /api/comparisons/:id
export const deleteComparison = async (req,res,next) => {
    try{
        const comparison = req.comparison;

        await Pair.deleteMany({comparison : comparison._id});

        await CodeFile.deleteMany({comparison : comparison._id});

        await comparison.deleteOne();

        res.json({message: "Comparison deleted"});
    }
    catch(err){
        next(err);
    }
};