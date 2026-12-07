import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import comparisonRoutes from "./routes/comparisonRoutes.js"
import pairRoutes from "./routes/pairRoutes.js";

dotenv.config();
const app = express();
app.set("trust proxy", 1);

app.use(helmet());
app.use(cors({origin: process.env.CLIENT_URL}));
app.use(express.json());

app.get("/api/health" , (req,res)=> res.json({status : "ok"}));

// Connect to MongoDB once, and reuse the same connection after that
let dbPromise = null;
function connectDB(){
   if(!dbPromise){
      dbPromise = mongoose.connect(process.env.MONGO_URI)
         .then(()=> console.log("MongoDB connected"))
         .catch((err)=> {
            dbPromise = null;   // so the next request tries again
            throw err;
         });
   }
   return dbPromise;
}

// Every API request below waits here until the database is connected
app.use(async (req,res,next)=>{
   try{
      await connectDB();
      next();
   }
   catch(err){
      console.log("MongoDB error:" , err.message);
      res.status(503).json({message : "Database is not available. Try again."});
   }
});

app.use("/api/auth", authRoutes);
app.use("/api/comparisons", comparisonRoutes);
app.use("/api/pairs",pairRoutes);

app.use(notFound);
app.use(errorHandler);

// On your laptop: connect first, then start the server (stop if the DB fails).
// On Vercel, Vercel runs the app itself (VERCEL is set automatically there).
if(!process.env.VERCEL){
   connectDB()
      .then(()=> app.listen(process.env.PORT , ()=> console.log(`Server on port ${process.env.PORT}`)))
      .catch((err)=> {
         console.log("MongoDB error:" , err.message);
         process.exit(1);
      });
}

export default app;