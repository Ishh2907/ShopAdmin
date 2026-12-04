
import express from "express";

import {
    register,
    read,
    readById,
    login,
    sendOTP, 
    verifyOTP
} from "../controllers/user.controller.js";

const router = express.Router();

router.post("/register", register);
router.post("/send-otp", sendOTP);
router.post("/verify-otp", verifyOTP);
router.post("/login", login);
router.get("/", read);
router.get("/:id", readById);

export default router;


