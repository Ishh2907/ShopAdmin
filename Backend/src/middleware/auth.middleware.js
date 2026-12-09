
import jwt from "jsonwebtoken";
import UserModel from "../models/user.model.js";

// VERIFY LOGIN TOKEN
export const verifyToken = async (req, res, next) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({
                message: "Please login first",
                success: false
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await UserModel.findById(decoded.userId)
            .select("-password");

        if (!user || !user.status) {
            return res.status(401).json({
                message: "Invalid user or inactive account",
                success: false
            });
        }

        req.user = user;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token",
            success: false
        });
    }
};

// ALLOW ONLY SUPERADMIN
export const verifySuperAdmin = (req, res, next) => {

    if (req.user?.role !== "superadmin") {
        return res.status(403).json({
            message: "Only Superadmin can perform this action",
            success: false
        });
    }

    next();
};
