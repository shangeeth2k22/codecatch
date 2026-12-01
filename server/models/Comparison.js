import mongoose from "mongoose";

const comparisonSchema = new mongoose.Schema(
    {
        owner : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "User",
            required : true
        },
        name : {
            type : String,
            trim : true,
            maxlength : 80,
            default : ""
        },
        language : {
            type : String, 
            enum : [ "cpp","java","python"],
            required : true
        },
        status : {
            type : String,
            enum: ["draft" , "done"],
            default : "draft"
        },
        threshold : {
            type : Number,
            min: 1,
            max : 100,
            default : 50
        },
        starterCode : {
            type : String,
            default : ""
        },
        fileCount : {
            type : Number,
            default : 0
        },
        pairCount : {
            type : Number,
            default : 0
        },
        highestScore : {
            type : Number,
            default : 0
        },
        redGroupCount : {
            type : Number,
            default : 0
        },
        skipped : [{
            name : String,
            reason : String
        }],
        expiresAt : {
            type : Date
        }

    },
    {
        timestamps : true
    }
);

comparisonSchema.index({owner : 1 , createdAt : -1});
comparisonSchema.index({expiresAt : 1}, { expireAfterSeconds : 0});

export default mongoose.model("Comparison" , comparisonSchema);