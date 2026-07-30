
import express from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
import connectCloudinary from '../config/cloudinary.js'
dotenv.config();
const router = express.Router();
const upload = multer({ dest: "uploads/" });

await connectCloudinary()
// POST route for image upload
router.post("/upload", upload.single("image"), async (req, res) => {
  try {
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "chat_app", // optional folder in Cloudinary
    });
    res.json({ url: result.secure_url }); // send back uploaded image URL
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Image upload failed" });
  }
});

export default router;

