import express from "express";

import {
    register,
    login
} from "../controllers/authController.js";

import {
    protect
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", register);
router.post("/login", login);

// Protected route
router.get("/profile", protect, (req, res) => {
    res.status(200).json({
        success: true,
        message: "User profile retrieved successfully.",
        data: req.user
    });
});

export default router;