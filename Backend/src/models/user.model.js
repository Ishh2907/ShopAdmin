
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Customer name is required"],
            trim: true
        },

        email: {
            type: String,
            required: [true, "Customer email is required"],
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: [true, "Password is required"]
        },

        phone: {
            type: String,
            trim: true,
            default: ""
        },

        role: {
            type: String,
            enum: ["user", "admin", "superadmin"],
            default: "user",
        },

        status: {
            type: Boolean,
            default: true,
        },
        isVerified: {
            type: Boolean,
            default: false,
        }, otp: {
            type: String,
            default: null,
        },

        otpExpire: {
            type: Date,
            default: null,
        },

        address: [
            {
                fullName: String,
                phone: String,
                addressLine: String,
                city: String,
                state: String,
                country: {
                    type: String,
                    default: "India",
                },
                pincode: String,
                isDefault: {
                    type: Boolean,
                    default: false,
                },
            }
        ],
    },
    {
        timestamps: true
    }
);

// Pre middleware
userSchema.pre("validate", function () {
    if (this.isModified("name") && this.name) {
        this.name = this.name.trim();
    }
    if (this.isModified("email") && this.email) {
        this.email = this.email.toLowerCase().trim();
    }
    if (this.isModified("phone") && this.phone) {
        this.phone = this.phone.trim();
    }
    if (this.isModified("city") && this.city) {
        this.city = this.city.trim();
    }
});

const UserModel = mongoose.model("users", userSchema);

export default UserModel;
