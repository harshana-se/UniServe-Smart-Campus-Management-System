import prisma from "../config/prisma.js";


// VALIDATE FACILITY INPUT

const validateFacilityData = (data, isUpdate = false) => {

    const allowedFields = [
        "facilityName",
        "facilityType",
        "location",
        "capacity",
        "description",
        "isAvailable"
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

    // Validate required fields during creation
    if (!isUpdate) {

        const requiredFields = [
            "facilityName",
            "facilityType",
            "location",
            "capacity"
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

    // Validate text fields
    const textFields = [
        "facilityName",
        "facilityType",
        "location"
    ];

    for (const field of textFields) {

        if (data[field] !== undefined) {

            if (
                typeof data[field] !== "string" ||
                data[field].trim() === ""
            ) {
                throw new Error(
                    `${field} must be a valid text value.`
                );
            }

            data[field] = data[field].trim();
        }
    }

    // Validate capacity
    if (data.capacity !== undefined) {

        if (
            !Number.isInteger(data.capacity) ||
            data.capacity <= 0
        ) {
            throw new Error(
                "Capacity must be a positive integer."
            );
        }
    }

    // Validate description
    if (data.description !== undefined) {

        if (
            data.description !== null &&
            typeof data.description !== "string"
        ) {
            throw new Error(
                "Description must be a text value."
            );
        }

        if (typeof data.description === "string") {
            data.description = data.description.trim();
        }
    }

    // Validate availability
    if (data.isAvailable !== undefined) {

        if (typeof data.isAvailable !== "boolean") {
            throw new Error(
                "isAvailable must be true or false."
            );
        }
    }

    return data;
};


// CREATE FACILITY

export const createFacility = async (facilityData) => {

    // Validate incoming data
    validateFacilityData(facilityData);

    // Save facility in PostgreSQL
    const facility = await prisma.facility.create({

        data: facilityData

    });

    return facility;
};


// GET ALL FACILITIES

export const getAllFacilities = async () => {

    const facilities = await prisma.facility.findMany({

        orderBy: {
            facilityId: "asc"
        }

    });

    return facilities;
};


// GET FACILITY BY ID

export const getFacilityById = async (facilityId) => {

    // Find facility using primary key
    const facility = await prisma.facility.findUnique({

        where: {
            facilityId: facilityId
        }

    });

    // Check whether facility exists
    if (!facility) {

        throw new Error("Facility not found.");

    }

    return facility;
};


// UPDATE FACILITY

export const updateFacility = async (
    facilityId,
    updateData
) => {

    // Validate updated information
    validateFacilityData(updateData, true);

    // Check facility existence
    await getFacilityById(facilityId);

    // Update facility information
    const updatedFacility = await prisma.facility.update({

        where: {
            facilityId: facilityId
        },

        data: updateData

    });

    return updatedFacility;
};


// DEACTIVATE FACILITY

export const deactivateFacility = async (facilityId) => {

    // Check whether facility exists
    const facility = await getFacilityById(facilityId);

    // Prevent unnecessary deactivation
    if (!facility.isAvailable) {

        throw new Error(
            "Facility is already deactivated."
        );

    }

    // Soft deactivation
    const updatedFacility = await prisma.facility.update({

        where: {
            facilityId: facilityId
        },

        data: {
            isAvailable: false
        }

    });

    return updatedFacility;
};
