import {
    registerUser,
    loginUser
} from "../services/authService.js";


// Register Controller
export const register = async (req, res) => {
    try {
        const { fullName, email, password, contactNumber } = req.body;

        // Validate required fields
        if (!fullName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Full name, email and password are required."
            });
        }

        // Validate email format
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        // Validate password length
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        // Register user
        const user = await registerUser({
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            password,
            contactNumber
        });

        return res.status(201).json({
            success: true,
            message: "Student account created successfully.",
            data: user
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// Login Controller
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const result = await loginUser({
            email: email.trim().toLowerCase(),
            password
        });

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            data: result
        });

    } catch (error) {
        const statusCode =
            error.message === "Invalid email or password." ? 401 :
            error.message.includes("inactive") ? 403 : 500;

        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};