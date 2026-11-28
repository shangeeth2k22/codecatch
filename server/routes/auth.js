import express from "express";
import { signup , login , me , googleLogin } from "../controllers/authController.js";
import { protect } from "../middleware/protect.js";
import rateLimit from "express-rate-limit";

const router = express.Router();

const authLimiter = rateLimit({
    windowMs : 15*60*1000 ,
    limit : 10,
    message : { message : "Too many tries. Please wait 15 minutes"},
    standardHeaders : "draft-7",
    legacyHeaders : false
});

router.post("/signup" , authLimiter, signup);
router.post("/login", authLimiter ,login);
router.post("/google",authLimiter, googleLogin);
router.get("/me", protect,me)

export default router;