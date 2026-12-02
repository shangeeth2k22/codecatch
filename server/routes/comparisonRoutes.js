import express from "express";
import { protect } from "../middleware/protect.js";
import upload from "../middleware/upload.js";
import { uploadFiles } from "../controllers/comparisonControllers.js";

const router = express.Router();

router.post("/upload" , protect , upload , uploadFiles);

export default router;