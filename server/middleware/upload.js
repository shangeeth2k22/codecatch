import multer from "multer";

const MB = 1024 * 1024;
const MAX_TOTAL = 21 * MB; // 20 MB + a little room for the form data

const multerUpload = multer({
    storage : multer.memoryStorage(),
    limits : {
        fileSize : 20 * MB,
        files : 200
    },
}).array("files");

export default function upload(req,res,next){
    const size = Number(req.headers["content-length"] || 0);
    if(size > MAX_TOTAL){
        return res.status(413).json({message : "Upload is too big (max 20 MB in total)"});
    }

    multerUpload(req,res,(err)=>{
        if(!err){
            return next();
        }

        if(err instanceof multer.MulterError){
            if(err.code === "LIMIT_FILE_SIZE"){
                return res.status(413).json({message : "File is too big (max 20 MB)"});
            }

            if(err.code === "LIMIT_FILE_COUNT"){
                return res.status(400).json({message : "Too many files (max 200)"});
            }

            if(err.code === "LIMIT_UNEXPECTED_FILE"){
                return res.status(400).json({message : 'Send the files in a field called "files"'});
            }

            return res.status(400).json({messsage : err.message});
        }
        next(err);
    });
}