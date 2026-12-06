import express from "express";
import { protect } from "../middleware/protect.js";
import upload from "../middleware/upload.js";
import { uploadFiles, deleteComparison, runComparison, listComparisons, getComparison, changeThreshold , listPairs, listFiles } from "../controllers/comparisonControllers.js";
import { ownComparison } from "../middleware/ownComparison.js";

const router = express.Router();

router.get("/", protect, listComparisons);
router.get("/:id" , protect , ownComparison , getComparison);
router.patch("/:id/threshold" , protect , ownComparison , changeThreshold);
router.get("/:id/pairs" , protect , ownComparison , listPairs);
router.get("/:id/files", protect , ownComparison, listFiles)
router.post("/upload" , protect , upload , uploadFiles);
router.post("/:id/run" , protect , ownComparison , runComparison);
router.delete("/:id", protect , ownComparison , deleteComparison);

export default router;