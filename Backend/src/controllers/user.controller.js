
import UserModel from "../models/user.model.js";
import Cryptr from "cryptr";
import { sendEmail } from "../utils/email.service.js";
import { randomInt } from "crypto";
import jwt from "jsonwebtoken";

const cryptr = new Cryptr(process.env.SECRET_KEY);
// const jwtSecret = process.env.JWT_SECRET;
// CREATE CUSTOMER

export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required",
                success: false
            });
        }

        const existingUser = await UserModel.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Customer email already exists",
                success: false
            });
        }

        const encryptedPassword = cryptr.encrypt(password);

        const user = await UserModel.create({
            name,
            email,
            password: encryptedPassword
        });

        res.status(201).json({
            message: "Customer created successfully",
            success: true,
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                city: user.city,
                isActive: user.isActive
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
            success: false
        });
    }
};

// LOGIN CUSTOMER
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required",
                success: false
            });
        }

        const user = await UserModel.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            return res.status(404).json({
                message: "Customer not found",
                success: false
            });
        }

        const decryptedPassword = cryptr.decrypt(user.password);

        if (password !== decryptedPassword) {
            return res.status(401).json({
                message: "Invalid password",
                success: false
            });
        }

        const token = jwt.sign({ userId: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.cookie('token', token, {
            maxAge: 24 * 60 * 60 * 1000, // 1 day
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // Use secure cookies in production
            sameSite: 'strict' // Adjust based on your requirements
        })

        res.status(200).json({
            message: "Customer logged in successfully",
            success: true,
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
            success: false
        });
    }
};

//send otp

// SEND OTP
export const sendOTP = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Email is required",
                success: false
            });
        }

        const user = await UserModel.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false
            });
        }

        if (user.isVerified) {
            return res.status(400).json({
                message: "Email is already verified",
                success: false
            });
        }

        const otp = randomInt(100000, 1000000).toString();

        user.otp = otp;
        user.otpExpire = new Date(Date.now() + 5 * 60 * 1000);

        await user.save();

        // Send OTP through email
        try {
            await sendEmail({
                to: user.email,
                type: "otp",
                data: { otp }
            });
        } catch (emailError) {
            // Clear OTP if email sending fails
            user.otp = null;
            user.otpExpire = null;
            await user.save();

            throw emailError;
        }

        return res.status(200).json({
            message: "OTP sent successfully",
            success: true
        });

    } catch (error) {
        console.error("SEND OTP ERROR:", error);

        return res.status(500).json({
            message: "Unable to send OTP",
            success: false
        });
    }
};

// VERIFY OTP
export const verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                message: "Email and OTP are required",
                success: false
            });
        }

        const user = await UserModel.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            return res.status(404).json({
                message: "Customer not found",
                success: false
            });
        }

        if (user.isVerified) {
            return res.status(400).json({
                message: "Customer is already verified",
                success: false
            });
        }

        if (user.otp !== otp) {
            return res.status(400).json({
                message: "Invalid OTP",
                success: false
            });
        }

        if (user.otpExpire < new Date()) {
            return res.status(400).json({
                message: "OTP has expired. Please request a new one.",
                success: false
            });
        }


        user.isVerified = true;
        user.otp = undefined; // Remove OTP from user object
        user.otpExpire = undefined; // Remove OTP expiration from user object
        await user.save();

        res.status(200).json({
            message: "OTP verified successfully",
            success: true
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
            success: false
        });
    }
};

// READ ALL CUSTOMERS WITH SEARCH AND PAGINATION
export const read = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            search = ""
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.max(1, Number(limit) || 10);

        const skip = (currentPage - 1) * pageLimit;

        const query = {};

        if (search.trim()) {
            query.$or = [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { phone: { $regex: search, $options: "i" } },
                { city: { $regex: search, $options: "i" } }
            ];
        }

        const users = await UserModel.find(query)
            .select("-password")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(pageLimit);

        const totalCustomers = await UserModel.countDocuments(query);

        res.status(200).json({
            message: "Customers fetched successfully",
            success: true,
            data: users,
            totalCustomers,
            totalPages: Math.ceil(totalCustomers / pageLimit),
            currentPage
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
            success: false
        });
    }
};


// READ CUSTOMER BY ID
export const readById = async (req, res) => {
    try {
        const user = await UserModel.findById(req.params.id)
            .select("-password");
        if (!user) {
            return res.status(404).json({
                message: "Customer not found",
                success: false
            });
        }

        res.status(200).json({
            message: "Customer fetched successfully",
            success: true,
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                city: user.city,
                isActive: user.isActive
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
            success: false
        });
    }
};


// DELETE CUSTOMER
export const deleteById = async (req, res) => {
    try {
        const user = await UserModel.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "Customer not found",
                success: false
            });
        }

        res.status(200).json({
            message: "Customer deleted successfully",
            success: true,
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                city: user.city,
                isActive: user.isActive
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
            success: false
        });
    }
};


// UPDATE CUSTOMER STATUS
export const statusUpdate = async (req, res) => {
    try {
        const { isActive } = req.body;

        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                message: "Valid isActive value is required",
                success: false
            });
        }

        const user = await UserModel.findByIdAndUpdate(
            req.params.id,
            { isActive },
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).json({
                message: "Customer not found",
                success: false
            });
        }

        res.status(200).json({
            message: "Customer status updated successfully",
            success: true,
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                city: user.city,
                isActive: user.isActive
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
            success: false
        });
    }
};


// UPDATE CUSTOMER DETAILS
export const updateByID = async (req, res) => {
    try {
        const { name, email, phone, city } = req.body;

        const user = await UserModel.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "Customer not found",
                success: false
            });
        }

        if (email) {
            const existingUser = await UserModel.findOne({
                email: email.toLowerCase().trim(),
                _id: { $ne: req.params.id }
            });

            if (existingUser) {
                return res.status(409).json({
                    message: "Email already belongs to another customer",
                    success: false
                });
            }
        }

        if (req.body.password) {
            user.password = cryptr.encrypt(req.body.password);
        }

        if (name !== undefined) user.name = name;
        if (email !== undefined) {
            user.email = email.toLowerCase().trim();
        }
        if (phone !== undefined) user.phone = phone;
        if (city !== undefined) user.city = city;

        await user.save();

        res.status(200).json({
            message: "Customer updated successfully",
            success: true,
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                city: user.city,
                isActive: user.isActive
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
            success: false
        });
    }

};


export const changeUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        // Only user and admin roles can be assigned
        if (!["user", "admin"].includes(role)) {
            return res.status(400).json({
                message: "Invalid role. Only user or admin can be assigned.",
                success: false
            });
        }

        const updatedUser = await UserModel.findByIdAndUpdate(
            id,
            { role },
            { new: true, runValidators: true }
        ).select("-password -otp");

        if (!updatedUser) {
            return res.status(404).json({
                message: "User not found",
                success: false
            });
        }

        return res.status(200).json({
            message: "User role updated successfully",
            success: true,
            data: updatedUser
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message,
            success: false
        });
    }
};


