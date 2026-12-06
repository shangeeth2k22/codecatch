import CodeFile from "../models/CodeFile.js";
import Pair from "../models/Pair.js";
import { buildGroups } from "./grouping.js";

// Builds everything the Report page needs, using the comparison's threshold
export async function getReport(comparison){
    const threshold = comparison.threshold;

    const files = await CodeFile.find({ comparison : comparison._id})
        .select("label bestScore")
        .lean();

    const redPairs = await Pair.find({
        comparison : comparison._id,
        score : { $gte : threshold}
    })
        .sort({ score : -1})
        .lean();

    // How many pairs are in each 10% range (for the chart)
    const buckets = await Pair.aggregate([
        {$match : {
            comparison : comparison._id
        }},
        { $bucket : {
            groupBy : "$score",
            boundaries : [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 101],
            output : { count : {$sum : 1}}
        }}
    ]);

    // $bucket skips empty ranges, so give those a count of 0
    const bands = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90].map((from) => ({
        from,
        count : buckets.find((b)=> b._id === from )?.count ?? 0
    }));
    
    //file id → label, so we can show names instead of ids
    const labelOf = new Map(files.map((f) => [String(f._id) , f.label]));

    //copy groups , with names
    const groups = buildGroups(redPairs,threshold).map((g) => ({
        highest : g.highest,
        files : g.files.map((id) => ({ id , label : labelOf.get(id)})),
        pairs : g.pairs.map((p)=> ({
            id : p._id,
            a : labelOf.get(String(p.fileA)),
            b : labelOf.get(String(p.fileB)),
            score : p.score
        }))
    }));

    // Clean files = files in no group, highest best score first
    const copied = new Set(groups.flatMap((g) => g.files.map((f) => f.id)));
    const clean = files
        .filter((f) => !copied.has(String(f._id)))
        .map((f) => ({ id : f._id, label : f.label , bestScore : f.bestScore}))
        .sort((a,b) => b.bestScore - a.bestScore);

    return {
        id : comparison._id,
        name : comparison.name,
        language : comparison.language,
        fileCount : comparison.fileCount,
        pairCount : comparison.pairCount,
        highestScore : comparison.highestScore,
        threshold,
        skipped : comparison.skipped,
        createdAt : comparison.createdAt,
        copiedCount : copied.size,
        groups,
        clean,
        bands
    };

}