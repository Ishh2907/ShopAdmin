import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";

const uploadImage = (req, res, folder) => {
    //create cloudinary storage for the selected folder
    const storage = new CloudinaryStorage({
        cloudinary: cloudinary,
        params: {
            folder: folder,
            allowedFormats: ["jpg", "jpeg", "png", "svg", "webp"],
        },
    });
    //create multer upload  instance
    const upload = multer({
        storage,
        limits: {
            fileSize: 2 * 1024 * 1024, //  max  2MB
        },
    });

    //create multer callback into a promise.
    return new Promise((resolve, reject) => {
        upload.single("image")(req, res, (error) => {
            if (error) {
                reject(error);
            } else {
                console.log("IMAGE UPLOADED:", req.file);
                resolve(req.file);
            }
        });
    });
};

export default uploadImage;