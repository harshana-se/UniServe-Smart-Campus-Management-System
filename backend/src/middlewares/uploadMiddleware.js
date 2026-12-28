import multer from "multer";
import fs from "fs";
import path from "path";

// Directory used to store maintenance evidence images.
const uploadDirectory = "uploads/maintenance";

// Create directory automatically if it does not exist.
if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

// Configure image storage.
const storage = multer.diskStorage({

    destination: (req, file, callback) => {
        callback(null, uploadDirectory);
    },

    filename: (req, file, callback) => {

        // Generate a unique filename.
        const uniqueName =
            `maintenance-${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname).toLowerCase()}`;

        callback(null, uniqueName);
    }
});

// Allow only supported image formats.
const fileFilter = (req, file, callback) => {

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        callback(null, true);
    } else {
        callback(new Error("Only JPG, PNG and WEBP images are allowed."));
    }
};

// Configure Multer.
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5 MB maximum
    }
});

// Middleware for one optional image.
export const uploadMaintenanceImage = upload.single("image");