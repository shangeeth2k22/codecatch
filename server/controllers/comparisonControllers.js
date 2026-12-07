import Comparison from "../models/Comparison.js";
import CodeFile from "../models/CodeFile.js";
import { readUploads } from "../services/unzip.js";
import { addLabels } from "../services/labels.js";
import Pair from "../models/Pair.js";
import { getPrints,getStarterSet } from "../similarity/engine.js";
import { score } from "../similarity/compare.js";
import { buildGroups } from "../services/grouping.js";
import { getReport } from "../services/report.js";

const ONE_HOUR = 60*60*1000;
const PAGE_SIZE = 50;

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

// POST /api/comparisons/:id/run
export const runComparison = async (req,res,next) =>{
    try{
        const comparison = req.comparison;
        const body = req.body ?? {};

        if(comparison.status !== "draft"){
            return res.status(400).json({message : "This comparison has already been run"});
        }
        
        const name = String(body.name ?? "").trim();
        if(!name || name.length > 80){
            return res.status(400).json({message : "Name must be 1-80 characters"});
        }

        const threshold = body.threshold === undefined ? 50 : Number(body.threshold);
        if(!Number.isInteger(threshold) || threshold < 1 || threshold > 100){
            return res.status(400).json({message : "Threshold must be 1-100"});
        }

        const starterCode = body.starterCode ?? "";
        if(typeof starterCode !== "string"){
            return res.status(400).json({message : "Starter code must be text"});
        }

        //Fingerprints for every file (once each)
        const lang = comparison.language;
        const files = await CodeFile.find({comparison : comparison._id});
        const starter = getStarterSet(starterCode, lang);
        const prints = files.map((f) => getPrints(f.code , lang));

        //Score every pair
        const best = files.map(()=> ({score : 0, match : null}));
        const pairs = [];

        for( let i = 0 ; i < files.length ; i++){
            for ( let j = i + 1 ; j < files.length ; j++){
                const s = score(prints[i],prints[j],starter);
                pairs.push({comparison: comparison._id , fileA : files[i]._id , fileB : files[j]._id , score : s});

                if( s > best[i].score){
                    best[i] = { score : s , match : files[j]._id};
                }
                if( s > best[j].score){
                    best[j] = { score : s , match : files[i]._id};
                }
            }
        }

        await Pair.deleteMany({comparison : comparison._id}); // safety: no old pairs left
        await Pair.insertMany(pairs);

        //Each file: best score + best match, and stop the 1-hour auto-delete
        await CodeFile.bulkWrite(
            files.map((f,i)=> ({
                updateOne : {
                    filter : { _id : f._id},
                    update : {
                        $set : { bestScore : best[i].score , bestMatch : best[i].match },
                        $unset : { expiresAt : ""}
                    },
                },
            }))
        );

        // The comparison goes last, so "done" means everything above worked
        comparison.name = name;
        comparison.threshold = threshold;
        comparison.starterCode = starterCode;
        comparison.status = "done";
        comparison.pairCount = pairs.length;
        comparison.highestScore = Math.max(0, ...pairs.map((p) => p.score));
        comparison.redGroupCount = buildGroups(pairs,threshold).length;
        comparison.expiresAt = undefined;
        await comparison.save();

        res.json({ id : comparison._id});
    }
    catch(err){
        next(err);
    }
};

export const listComparisons = async (req,res,next) =>{
    try{
        const comparisons = await Comparison.find({owner : req.user._id, status : "done" })
          .sort({ createdAt : -1 })
          .select("name language fileCount pairCount highestScore redGroupCount threshold createdAt")
          .lean();

        res.json(comparisons);
    }
    catch(err){
        next(err);
    }
};

// GET /api/comparisons/:id
export const getComparison = async (req,res,next) => {
    try{
        const comparison = req.comparison;

        if(comparison.status !== "done"){
            return res.status(400).json({message : "This comparison hasn't been run yet"});
        }

        res.json(await getReport(comparison));
    }
    catch(err){
        next(err);
    }
}

// PATCH /api/comparisons/:id/threshold
export const changeThreshold = async (req,res,next) => {
    try{
        const comparison = req.comparison;
        
        if(comparison.status !== "done"){
            return res.status(400).json({message : "This comparison hasn't been run yet"});
        }

        const threshold = Number(req.body?.threshold);
        if(!Number.isInteger(threshold) || threshold < 1 || threshold > 100){
            return res.status(400).json({message : "Threshold must be 1-100"});
        }

        // New threshold → new groups
        comparison.threshold = threshold;
        const report = await getReport(comparison);

        // Keep the Home card's red group count correct too
        comparison.redGroupCount = report.groups.length;
        await comparison.save();

        res.json(report);

    }
    catch(err){
        next(err);
    }
}

// GET /api/comparisons/:id/pairs?page=1&search=kamal&filter=red
export const listPairs = async (req,res,next) => {
    try{
        const comparison = req.comparison;

        if(comparison.status !== "done"){
            return res.status(400).json({ message : "This comparison hasn't been run yet" });
        }

        const page = Math.max(1, parseInt(req.query.page) || 1);
        const search = String(req.query.search ?? "").trim();
        const filter = req.query.filter;

        // Build the search rules step by step
        const query = { comparison : comparison._id };

        if(filter === "red"){
            query.score = { $gte : comparison.threshold };
        }
        else if(filter === "green"){
            query.score = { $lt : comparison.threshold };
        }

        if(search){
            // Make symbols like ( . + plain text, so "main.cpp (1)" works
            const safe = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

            // Files whose name contains the search text (any case)
            const files = await CodeFile.find({
                comparison : comparison._id,
                label : { $regex : safe, $options : "i" }
            }).select("_id").lean();

            const ids = files.map((f) => f._id);

            // The pair has that file on the left OR the right
            query.$or = [{ fileA : { $in : ids } }, { fileB : { $in : ids } }];
        }

        const total = await Pair.countDocuments(query);

        const pairs = await Pair.find(query)
            .sort({ score : -1, _id : 1 })
            .skip((page - 1) * PAGE_SIZE)
            .limit(PAGE_SIZE)
            .populate("fileA fileB", "label")
            .lean();

        res.json({
            name : comparison.name,
            threshold : comparison.threshold,
            pairCount : comparison.pairCount,
            page,
            pages : Math.max(1, Math.ceil(total / PAGE_SIZE)),
            total,
            pairs : pairs.map((p) => ({
                id : p._id,
                a : p.fileA.label,
                b : p.fileB.label,
                score : p.score
            }))
        });
    }
    catch(err){
        next(err);
    }
};

// GET /api/comparisons/:id/files
export const listFiles = async (req,res,next) => {
    try{
        const comparison = req.comparison;

        if(comparison.status !== "done"){
            return res.status(400).json({message : "This comparison hasn't been run yet"});
        }

        // Every file once: its best score + the name of its best match
        const files = await CodeFile.find({comparison : comparison._id})
            .select("label bestScore bestMatch")
            .populate("bestMatch","label")
            .sort({ bestScore : -1 , label : 1})
            .collation({locale : "en" , numericOrdering : true})
            .lean();

        res.json({
            threshold : comparison.threshold,
            files : files.map((f) => ({
                id : f._id,
                label : f.label,
                bestScore : f.bestScore,
                bestMatch : f.bestMatch?.label ?? null
            }))
        });
    }
    catch(err){
        next(err);
    }
}