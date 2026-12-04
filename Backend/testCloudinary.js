
import dotenv from "dotenv";
import { v2 as cloudinary } from "cloudinary";

dotenv.config();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

try {
    const result = await cloudinary.uploader.upload(
        "https://res.cloudinary.com/demo/image/upload/sample.jpg",
        {
            folder: "test"
        }
    );

    console.log("UPLOAD SUCCESS:", result.secure_url);
} catch (error) {
    console.log("CLOUDINARY ERROR:", error.message);
    console.log("HTTP CODE:", error.http_code);
    console.log("ERROR DETAILS:", error);
}
