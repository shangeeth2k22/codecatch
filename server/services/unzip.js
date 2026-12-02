import AdmZip from "adm-zip";
import { getLanguage } from "./detectLanguage.js";

const MB = 1024 * 1024;
const MAX_CODE_FILE = 1 * MB;
const MAX_UNZIPPED = 100* MB;
const MAX_CODE_FILES = 200;

//makes an error that our error handler understands
function httpError(status , message){
    const err = new Error(message);
    err.status = status;
    return err;
}

//uploaded = req.files from Multer
export function readUploads(uploaded){
    if(!uploaded ||uploaded.length === 0){
        throw httpError(400, "Please choose a ZIP or code files");
    }

    //one zip or many loose files (not both)
    const zips = uploaded.filter((f) => f.originalname.toLowerCase().endsWith(".zip"));
    if(zips.length > 0 && uploaded.length > 1){
        throw httpError(400, "Upload one zip, or code files - not both");
    }

    //Make one simple list { path , buffer }
    const items = zips.length === 1 ? openZip(zips[0].buffer) : uploaded.map((f)=> ({path : f.originalname, buffer : f.buffer}));

    //keep the code files, skip the rest
    const files = [];
    const skipped = [];
    const languages = new Set();

    for(const item of items){
        //Is it a file we should skip?
        const name = item.path.split("/").pop();
        const reason = skipReason(item.path, name);
        if(reason){
            skipped.push({name : item.path , reason});
            continue;
        }

        if(item.buffer.length > MAX_CODE_FILE) {
            throw httpError(413, `${item.path} is too big (max 1 MB)`);
        }

        //Is it empty?
        const code = item.buffer.toString("utf8");
        if(code.trim() === ""){
            skipped.push({name : item.path, reason : "empty file"});
        }

        languages.add(getLanguage(name));
        files.push({path : item.path , code});
    }

    //final checks
    if(languages.size > 1){
        throw httpError(400, "Please upload one language at a time");
    }
    if(files.length > MAX_CODE_FILES){
        throw httpError(400, "Too many files (max 200)");
    }
    if(files.length < 2){
        throw httpError(400, "Upload at least 2 code files");
    }

    return { language : [...languages][0], files, skipped};

}

function openZip(buffer){
    let zip;
    try{
        zip = new AdmZip(buffer);   //opens the ZIP from its bytes in memory
    }
    catch{
        throw httpError(400, "This ZIP file is broken");
    }

    const entries = zip.getEntries().filter((e)=> !e.isDirectory);

    // ZIP bomb check: add up the unzipped sizes BEFORE unzipping
    const total = entries.reduce((sum,e) => sum + e.header.size , 0);
    if(total > MAX_UNZIPPED){
        throw httpError(413, "ZIP is too big when unzipped");
    }

    return entries.map((e) => ({
        path : e.entryName.replace(/\\/g , "/") , //// some ZIPs use \ instead of /
        buffer : e.getData()   //getData() = take each item out and unpack it
    }));
}

// Why skip this file?  It returns null → keep the file
function skipReason(path , name){
    if(path.startsWith("__MACOSX/") || path.includes("/__MACOSX/")){
        return "MAC system file";
    }
    if(name.startsWith(".")){
        return "hidden files";
    }
    if(!getLanguage(name)){
        return "not a code file";
    }

    return null;
}
