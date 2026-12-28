import prisma from "../config/prisma.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { USER_ROLES } from "../utils/userRoles.js";

// Register a new student
export const registerUser = async ({
    fullName,
    email,
    password,
    contactNumber
}) => {

    // Check whether email already exists
    const existingUser = await prisma.user.findUnique({
        where: { email }
    });

    if (existingUser) {
        throw new Error("An account with this email already exists.");
    }

    // Hash the password before saving
    const passwordHash = await bcrypt.hash(password, 12);

    // Create new student account
    const user = await prisma.user.create({
        data: {
            fullName,
            email,
            passwordHash,
            contactNumber: contactNumber || null,
            role: USER_ROLES.STUDENT
        },
        select: {
            userId: true,
            fullName: true,
            email: true,
            role: true,
            contactNumber: true,
            isActive: true
        }
    });

    return user;
};


// Login existing user
export const loginUser = async ({ email, password }) => {

    // Find user by email
    const user = await prisma.user.findUnique({
        where: { email }
    });

    if (!user) {
        throw new Error("Invalid email or password.");
    }

    // Check account status
    if (!user.isActive) {
        throw new Error("Your account is inactive. Contact an administrator.");
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!isPasswordValid) {
        throw new Error("Invalid email or password.");
    }

    // Check JWT secret
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured.");
    }

    // Generate JWT token
    const token = jwt.sign(
        {
            userId: user.userId,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d"
        }
    );

    // Return user details without password hash
    const safeUser = {
        userId: user.userId,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        contactNumber: user.contactNumber,
        isActive: user.isActive
    };

    return {
        user: safeUser,
        token
    };
};