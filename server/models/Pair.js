import mongoose from "mongoose";

const pairSchema = new mongoose.Schema({
    comparison : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Comparison",
        required : true
    },
    fileA : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "CodeFile",
        required : true
    },
    fileB : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "CodeFile",
        required : true
    },
    score : {
        type : Number,
        min : 0,
        max : 100,
        required : true
    }

});

pairSchema.index({comparison : 1 , score : -1});

export default mongoose.model("Pair" , pairSchema);