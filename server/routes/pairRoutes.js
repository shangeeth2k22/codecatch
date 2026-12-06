import express from "express";
import { protect } from "../middleware/protect.js";
import { getPair } from "../controllers/pairControllers.js";

const router = express.Router();

router.get("/:id", protect , getPair);

export default router;