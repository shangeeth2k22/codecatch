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
app.use("/api/auth", authRoutes);
app.use("/api/comparisons", comparisonRoutes);
app.use("/api/pairs",pairRoutes);

app.use(notFound);
app.use(errorHandler);

mongoose
   .connect(process.env.MONGO_URI)
   .then(()=>{
    console.log("MongoDB connected");
   })
   .catch((err)=> {
      console.log("MongoDB error:" , err.message);
      process.exit(1);
   } );

// On Vercel, Vercel runs the app itself (VERCEL is set automatically there).
if(!process.env.VERCEL){
   app.listen(process.env.PORT , () => console.log(`Server on port ${process.env.PORT}`) );
}

export default app;