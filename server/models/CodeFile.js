import mongoose from "mongoose";

const codeFileSchema = new mongoose.Schema({
    comparison : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Comparison",
        required : true
    },
    label :{
        type : String,
        required : true
    },
    path : {
        type : String,
        required : true
    },
    code : {
        type :String,
        default : ""
    },
    lineCount : {
        type : Number,
        default : 0
    },
    bestScore : {
        type : Number,
        default : 0
    },
    bestMatch : {
        type : mongoose.Schema.Types.ObjectId,
        ref  : "CodeFile",
        default : null
    },
    expiresAt : {
        type : Date
    }
    
});

codeFileSchema.index({comparison : 1});
codeFileSchema.index({expiresAt : 1}, {expireAfterSeconds : 0});

export default mongoose.model("CodeFile" , codeFileSchema);