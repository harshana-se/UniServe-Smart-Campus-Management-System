import {
    ALL_USER_ROLES
} from "../utils/userRoles.js";


// Validate user information
export const validateUserData = (data, isUpdate = false) => {

    // Fields allowed to be submitted
    const allowedFields = [

        "fullName",
        "email",
        "password",
        "contactNumber",
        "role",
        "departmentId"

    ];


    // Reject unexpected fields
    const invalidFields = Object.keys(data).filter(

        field => !allowedFields.includes(field)

    );

    if (invalidFields.length > 0) {

        throw new Error(
            `Invalid fields: ${invalidFields.join(", ")}`
        );

    }


    // Required fields during user creation
    if (!isUpdate) {

        const requiredFields = [

            "fullName",
            "email",
            "password",
            "role"

        ];

        for (const field of requiredFields) {

            if (
                data[field] === undefined ||
                data[field] === null ||
                data[field] === ""
            ) {

                throw new Error(`${field} is required.`);

            }

        }

    }


    // Validate full name
    if (data.fullName !== undefined) {

        if (
            typeof data.fullName !== "string" ||
            data.fullName.trim() === ""
        ) {

            throw new Error("Full name must be valid text.");

        }

        data.fullName = data.fullName.trim();

    }


    // Validate email
    if (data.email !== undefined) {

        if (typeof data.email !== "string") {

            throw new Error("Email must be a valid text value.");

        }

        const email = data.email.trim().toLowerCase();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {

            throw new Error("Please enter a valid email address.");

        }

        data.email = email;

    }


    // Validate password
    if (data.password !== undefined) {

        if (
            typeof data.password !== "string" ||
            data.password.length < 8
        ) {

            throw new Error(
                "Password must contain at least 8 characters."
            );

        }

    }


    // Validate contact number
    if (data.contactNumber !== undefined) {

        if (
            data.contactNumber !== null &&
            (
                typeof data.contactNumber !== "string" ||
                data.contactNumber.trim() === ""
            )
        ) {

            throw new Error("Contact number must be valid text.");

        }

        if (typeof data.contactNumber === "string") {

            data.contactNumber = data.contactNumber.trim();

        }

    }


    // Validate user role
    if (data.role !== undefined) {

        if (!ALL_USER_ROLES.includes(data.role)) {

            throw new Error("Invalid user role.");

        }

    }


    // Validate department ID
    if (data.departmentId !== undefined) {

        if (
            data.departmentId !== null &&
            (
                !Number.isInteger(data.departmentId) ||
                data.departmentId <= 0
            )
        ) {

            throw new Error("Invalid department ID.");

        }

    }

    return data;

};