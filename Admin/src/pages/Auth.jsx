
import React, { useState } from "react";
import api from "../api/axiosInstance";

const Auth = () => {
    const [activeForm, setActiveForm] = useState("create");

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        otp: ""
    });

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // CREATE CUSTOMER
    const handleCreate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const response = await api.post("/users/register", {
                name: formData.name,
                email: formData.email,
                password: formData.password
            });

            if (response.data.success) {
                // Send OTP after registration
                await api.post("/users/send-otp", {
                    email: formData.email
                });

                setActiveForm("otp");
                setMessage("Account created! OTP sent to your email.");
            } else {
                setMessage(response.data.message);
            }

        } catch (error) {
            setMessage(
                error.response?.data?.message || "Unable to create account"
            );
        } finally {
            setLoading(false);
        }
    };

    // LOGIN
    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const response = await api.post("/users/login", {
                email: formData.email,
                password: formData.password
            });

            if (response.data.success) {
                setMessage("Login successful!");
                console.log("Logged in user:", response.data.data);
            } else {
                setMessage(response.data.message);
            }

        } catch (error) {
            setMessage(
                error.response?.data?.message || "Login failed"
            );
        } finally {
            setLoading(false);
        }
    };

    // SEND OTP AGAIN
    const handleSendOTP = async () => {
        setLoading(true);
        setMessage("");

        try {
            const response = await api.post("/users/send-otp", {
                email: formData.email
            });

            setMessage(response.data.message || "OTP sent successfully");

        } catch (error) {
            setMessage(
                error.response?.data?.message || "Unable to send OTP"
            );
        } finally {
            setLoading(false);
        }
    };

    // VERIFY OTP
    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const response = await api.post("/users/verify-otp", {
                email: formData.email,
                otp: formData.otp
            });

            if (response.data.success) {
                setMessage("Email verified successfully! Please login.");
                setActiveForm("login");

                setFormData({
                    ...formData,
                    otp: "",
                    password: ""
                });
            } else {
                setMessage(response.data.message);
            }

        } catch (error) {
            setMessage(
                error.response?.data?.message || "OTP verification failed"
            );
        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#009b8c] focus:ring-2 focus:ring-[#009b8c]/10";

    const buttonClass =
        "w-full bg-[#009b8c] hover:bg-[#008477] text-white py-3 rounded-xl font-semibold transition disabled:opacity-60";

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-5">

            <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">

                <div className="text-center mb-7">
                    <h1 className="text-2xl font-bold text-gray-800">
                        Customer Account
                    </h1>
                    <p className="text-gray-500 text-sm mt-2">
                        Create an account or access your account
                    </p>
                </div>

                {/* FORM TABS */}
                <div className="grid grid-cols-3 bg-gray-100 rounded-xl p-1 mb-7">

                    <button
                        type="button"
                        onClick={() => {
                            setActiveForm("create");
                            setMessage("");
                        }}
                        className={`py-2 rounded-lg text-sm font-medium ${
                            activeForm === "create"
                                ? "bg-white text-[#009b8c] shadow"
                                : "text-gray-500"
                        }`}
                    >
                        Create
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setActiveForm("login");
                            setMessage("");
                        }}
                        className={`py-2 rounded-lg text-sm font-medium ${
                            activeForm === "login"
                                ? "bg-white text-[#009b8c] shadow"
                                : "text-gray-500"
                        }`}
                    >
                        Login
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setActiveForm("otp");
                            setMessage("");
                        }}
                        className={`py-2 rounded-lg text-sm font-medium ${
                            activeForm === "otp"
                                ? "bg-white text-[#009b8c] shadow"
                                : "text-gray-500"
                        }`}
                    >
                        Verify OTP
                    </button>

                </div>

                {/* MESSAGE */}
                {message && (
                    <div className="mb-5 p-3 rounded-lg bg-teal-50 text-teal-700 text-sm">
                        {message}
                    </div>
                )}

                {/* CREATE FORM */}
                {activeForm === "create" && (
                    <form onSubmit={handleCreate} className="space-y-4">

                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Customer Name
                            </label>
                            <input
                                type="text"
                                name="name"
                                placeholder="Enter your name"
                                value={formData.name}
                                onChange={handleChange}
                                className={inputClass}
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Email Address
                            </label>
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                className={inputClass}
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                name="password"
                                placeholder="Create a password"
                                value={formData.password}
                                onChange={handleChange}
                                className={inputClass}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={buttonClass}
                        >
                            {loading ? "Creating..." : "Create Account"}
                        </button>

                    </form>
                )}

                {/* LOGIN FORM */}
                {activeForm === "login" && (
                    <form onSubmit={handleLogin} className="space-y-4">

                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Email Address
                            </label>
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                className={inputClass}
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                className={inputClass}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={buttonClass}
                        >
                            {loading ? "Logging in..." : "Login"}
                        </button>

                    </form>
                )}

                {/* OTP FORM */}
                {activeForm === "otp" && (
                    <form onSubmit={handleVerifyOTP} className="space-y-4">

                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Email Address
                            </label>
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter registered email"
                                value={formData.email}
                                onChange={handleChange}
                                className={inputClass}
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Enter 6-Digit OTP
                            </label>
                            <input
                                type="text"
                                name="otp"
                                placeholder="Enter OTP"
                                value={formData.otp}
                                onChange={handleChange}
                                maxLength={6}
                                className={inputClass}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={buttonClass}
                        >
                            {loading ? "Verifying..." : "Verify OTP"}
                        </button>

                        <button
                            type="button"
                            onClick={handleSendOTP}
                            disabled={loading}
                            className="w-full text-[#009b8c] font-semibold text-sm py-2"
                        >
                            Resend OTP
                        </button>

                    </form>
                )}

            </div>
        </div>
    );
};

export default Auth;
