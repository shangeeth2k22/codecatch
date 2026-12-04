import express from "express";
import { protect } from "../middleware/protect.js";
import upload from "../middleware/upload.js";
import { uploadFiles, deleteComparison, runComparison } from "../controllers/comparisonControllers.js";
import { ownComparison } from "../middleware/ownComparison.js";

const router = express.Router();

router.post("/upload" , protect , upload , uploadFiles);
router.post("/:id/run" , protect , ownComparison , runComparison);
router.delete("/:id", protect , ownComparison , deleteComparison);

export default router;