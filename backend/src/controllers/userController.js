import {

    createUser,

    getAllUsers,

    getUserById,

    updateUser,

    changeUserRole,

    deactivateUser,

    activateUser,

    getAllDepartments

} from "../services/userService.js";


// HELPER - VALIDATE USER ID
const validateUserId = (id) => {

    const userId = Number(id);

    if (
        !Number.isInteger(userId) ||
        userId <= 0
    ) {

        return null;

    }

    return userId;

};


// HELPER - HANDLE ERRORS
const handleError = (res, error) => {

    console.error("User Management Error:", error.message);


    // Validation errors
    if (
        error.message.includes("required") ||
        error.message.includes("Invalid") ||
        error.message.includes("must") ||
        error.message.includes("valid") ||
        error.message.includes("already")
    ) {

        return res.status(400).json({

            success: false,

            message: error.message

        });

    }


    // User or department not found
    if (
        error.message === "User not found." ||
        error.message === "Department not found."
    ) {

        return res.status(404).json({

            success: false,

            message: error.message

        });

    }


    // Permission-related business errors
    if (
        error.message.includes("cannot")
    ) {

        return res.status(403).json({

            success: false,

            message: error.message

        });

    }


    // Unexpected errors
    return res.status(500).json({

        success: false,

        message: "Internal server error."

    });

};


// CREATE USER
export const createUserController = async (req, res) => {

    try {

        const user = await createUser(req.body);

        return res.status(201).json({

            success: true,

            message: "User created successfully.",

            data: user

        });

    } catch (error) {

        return handleError(res, error);

    }

};


// GET ALL USERS
export const getAllUsersController = async (req, res) => {

    try {

        const filters = {

            role: req.query.role,

            search: req.query.search,

            departmentId: req.query.departmentId,

            isActive:
                req.query.isActive === undefined
                    ? undefined
                    : req.query.isActive === "true"

        };


        const users = await getAllUsers(filters);

        return res.status(200).json({

            success: true,

            message: "Users retrieved successfully.",

            data: users

        });

    } catch (error) {

        return handleError(res, error);

    }

};


// GET USER BY ID
export const getUserByIdController = async (req, res) => {

    try {

        const userId = validateUserId(req.params.id);

        if (!userId) {

            return res.status(400).json({

                success: false,

                message: "Invalid user ID."

            });

        }


        const user = await getUserById(userId);

        return res.status(200).json({

            success: true,

            message: "User retrieved successfully.",

            data: user

        });

    } catch (error) {

        return handleError(res, error);

    }

};


// UPDATE USER
export const updateUserController = async (req, res) => {

    try {

        const userId = validateUserId(req.params.id);

        if (!userId) {

            return res.status(400).json({

                success: false,

                message: "Invalid user ID."

            });

        }


        const user = await updateUser(userId, req.body);

        return res.status(200).json({

            success: true,

            message: "User updated successfully.",

            data: user

        });

    } catch (error) {

        return handleError(res, error);

    }

};


// CHANGE USER ROLE
export const changeUserRoleController = async (req, res) => {

    try {

        const userId = validateUserId(req.params.id);

        if (!userId) {

            return res.status(400).json({

                success: false,

                message: "Invalid user ID."

            });

        }


        const { role } = req.body;

        if (!role) {

            return res.status(400).json({

                success: false,

                message: "New user role is required."

            });

        }


        const user = await changeUserRole(

            userId,

            role,

            req.user.userId

        );


        return res.status(200).json({

            success: true,

            message: "User role updated successfully.",

            data: user

        });

    } catch (error) {

        return handleError(res, error);

    }

};


// DEACTIVATE USER
export const deactivateUserController = async (req, res) => {

    try {

        const userId = validateUserId(req.params.id);

        if (!userId) {

            return res.status(400).json({

                success: false,

                message: "Invalid user ID."

            });

        }


        const user = await deactivateUser(

            userId,

            req.user.userId

        );


        return res.status(200).json({

            success: true,

            message: "User deactivated successfully.",

            data: user

        });

    } catch (error) {

        return handleError(res, error);

    }

};


// ACTIVATE USER
export const activateUserController = async (req, res) => {

    try {

        const userId = validateUserId(req.params.id);

        if (!userId) {

            return res.status(400).json({

                success: false,

                message: "Invalid user ID."

            });

        }


        const user = await activateUser(userId);

        return res.status(200).json({

            success: true,

            message: "User activated successfully.",

            data: user

        });

    } catch (error) {

        return handleError(res, error);

    }

};


// GET ALL DEPARTMENTS
export const getAllDepartmentsController = async (req, res) => {

    try {

        const departments = await getAllDepartments();

        return res.status(200).json({

            success: true,

            message: "Departments retrieved successfully.",

            data: departments

        });

    } catch (error) {

        return handleError(res, error);

    }

};