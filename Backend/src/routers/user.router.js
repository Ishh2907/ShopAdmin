
import express from "express";

import {
    register,
    read,
    readById,
    login,
    sendOTP,
    verifyOTP,
    changeUserRole
} from "../controllers/user.controller.js";

import {
    verifyToken,
    verifySuperAdmin
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/send-otp", sendOTP);
router.post("/verify-otp", verifyOTP);
router.post("/login", login);

// User management - Superadmin only
router.get("/", verifyToken, verifySuperAdmin, read);

router.patch(
    "/:id/role",
    verifyToken,
    verifySuperAdmin,
    changeUserRole
);

router.get("/:id", verifyToken, verifySuperAdmin, readById);

export default router;
