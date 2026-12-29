import prisma from "../config/prisma.js";

import bcrypt from "bcryptjs";

import {
    USER_ROLES
} from "../utils/userRoles.js";

import {
    validateUserData
} from "../validations/userValidation.js";


// Fields returned when retrieving users.
// Password hashes are never returned.
const userSelect = {

    userId: true,

    fullName: true,

    email: true,

    role: true,

    contactNumber: true,

    isActive: true,

    departmentId: true,

    department: {
        select: {
            departmentId: true,
            departmentName: true
        }
    }

};


// CREATE USER
export const createUser = async (userData) => {

    // Validate incoming user information
    validateUserData(userData);

    const {
        fullName,
        email,
        password,
        contactNumber,
        role,
        departmentId
    } = userData;


    // Check whether email already exists
    const existingUser = await prisma.user.findUnique({

        where: { email }

    });

    if (existingUser) {

        throw new Error(
            "A user with this email already exists."
        );

    }


    // Check department existence
    if (departmentId) {

        const department = await prisma.department.findUnique({

            where: {
                departmentId
            }

        });

        if (!department) {

            throw new Error("Department not found.");

        }

    }


    // Hash password before storing it
    const passwordHash = await bcrypt.hash(password, 12);


    // Create user in PostgreSQL
    const user = await prisma.user.create({

        data: {

            fullName,

            email,

            passwordHash,

            contactNumber: contactNumber || null,

            role,

            departmentId: departmentId || null

        },

        select: userSelect

    });

    return user;

};


// GET ALL USERS
export const getAllUsers = async (filters = {}) => {

    const where = {};


    // Filter by user role
    if (filters.role) {

        where.role = filters.role;

    }


    // Filter by account status
    if (filters.isActive !== undefined) {

        where.isActive = filters.isActive;

    }


    // Filter by department
    if (filters.departmentId) {

        where.departmentId = Number(filters.departmentId);

    }


    // Search by name or email
    if (filters.search) {

        where.OR = [

            {
                fullName: {
                    contains: filters.search,
                    mode: "insensitive"
                }
            },

            {
                email: {
                    contains: filters.search,
                    mode: "insensitive"
                }
            }

        ];

    }


    // Retrieve users from database
    const users = await prisma.user.findMany({

        where,

        select: userSelect,

        orderBy: {
            userId: "asc"
        }

    });

    return users;

};


// GET USER BY ID
export const getUserById = async (userId) => {

    const user = await prisma.user.findUnique({

        where: {
            userId
        },

        select: userSelect

    });


    // Check user existence
    if (!user) {

        throw new Error("User not found.");

    }

    return user;

};


// UPDATE USER
export const updateUser = async (userId, updateData) => {

    // Validate updated information
    validateUserData(updateData, true);


    // Check whether user exists
    await getUserById(userId);


    // Check duplicate email
    if (updateData.email) {

        const existingUser = await prisma.user.findUnique({

            where: {
                email: updateData.email
            }

        });

        if (
            existingUser &&
            existingUser.userId !== userId
        ) {

            throw new Error(
                "A user with this email already exists."
            );

        }

    }


    // Validate department
    if (
        updateData.departmentId !== undefined &&
        updateData.departmentId !== null
    ) {

        const department = await prisma.department.findUnique({

            where: {
                departmentId: updateData.departmentId
            }

        });

        if (!department) {

            throw new Error("Department not found.");

        }

    }


    // Prepare update data
    const data = { ...updateData };


    // Hash new password if password is updated
    if (data.password) {

        data.passwordHash = await bcrypt.hash(
            data.password,
            12
        );

        delete data.password;

    }


    // Update user information
    const updatedUser = await prisma.user.update({

        where: {
            userId
        },

        data,

        select: userSelect

    });

    return updatedUser;

};


// CHANGE USER ROLE
export const changeUserRole = async (userId, newRole, actorId) => {

    // Validate role
    if (!Object.values(USER_ROLES).includes(newRole)) {

        throw new Error("Invalid user role.");

    }


    // Find target user
    const user = await getUserById(userId);


    // Prevent changing own administrator role
    if (userId === actorId) {

        throw new Error(
            "You cannot change your own user role."
        );

    }


    // Update role
    const updatedUser = await prisma.user.update({

        where: {
            userId
        },

        data: {
            role: newRole
        },

        select: userSelect

    });

    return updatedUser;

};


// DEACTIVATE USER
export const deactivateUser = async (userId, actorId) => {

    const user = await getUserById(userId);


    // Prevent administrator from deactivating own account
    if (userId === actorId) {

        throw new Error(
            "You cannot deactivate your own account."
        );

    }


    // Prevent repeated deactivation
    if (!user.isActive) {

        throw new Error("User account is already deactivated.");

    }


    // Soft deactivate user
    const updatedUser = await prisma.user.update({

        where: {
            userId
        },

        data: {
            isActive: false
        },

        select: userSelect

    });

    return updatedUser;

};


// ACTIVATE USER
export const activateUser = async (userId) => {

    const user = await getUserById(userId);


    // Prevent repeated activation
    if (user.isActive) {

        throw new Error("User account is already active.");

    }


    // Activate user account
    const updatedUser = await prisma.user.update({

        where: {
            userId
        },

        data: {
            isActive: true
        },

        select: userSelect

    });

    return updatedUser;

};


// GET ALL DEPARTMENTS
export const getAllDepartments = async () => {

    const departments = await prisma.department.findMany({

        select: {

            departmentId: true,

            departmentName: true,

            location: true

        },

        orderBy: {
            departmentName: "asc"
        }

    });

    return departments;

};