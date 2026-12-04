import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import connectDB from "./config/db.config.js";
import categoryRouter from "./routers/category.router.js";
import productRouter from "./routers/product.router.js";
import userRouter from "./routers/user.router.js";

const app = express();
app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://localhost:5175",
        "http://localhost:3000"
    ],
    credentials: true
}));

// Database connection
mongoose.connect("mongodb://localhost:27017/ecommerce")
    .then(() => console.log("Database Connected"))
    .catch((error) => console.log(error));

//middleware
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// Server route
app.get("/", (req, res) => {
    res.send("Server is running successfully!");
});

//database connected
connectDB();

//API
app.use("/api/categories",categoryRouter);
app.use("/api/products",productRouter);
app.use("/api/users",userRouter);
// Start server
app.listen(process.env.PORT , () => {
    console.log("Server running on port 5000");
});