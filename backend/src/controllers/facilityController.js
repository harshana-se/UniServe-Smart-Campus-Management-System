import {
    createFacility,
    getAllFacilities,
    getFacilityById,
    updateFacility,
    deactivateFacility
} from "../services/facilityService.js";


// HELPER - HANDLE ERRORS

const handleError = (res, error) => {

    console.error("Facility Error:", error.message);

    // Validation errors
    if (
        error.message.includes("required") ||
        error.message.includes("Invalid fields") ||
        error.message.includes("must be") ||
        error.message.includes("valid text")
    ) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    // Facility not found
    if (error.message === "Facility not found.") {

        return res.status(404).json({
            success: false,
            message: error.message
        });
    }

    // Already deactivated
    if (error.message.includes("already deactivated")) {

        return res.status(409).json({
            success: false,
            message: error.message
        });
    }

    // Unexpected server error
    return res.status(500).json({
        success: false,
        message: "Internal server error."
    });
};


// HELPER - VALIDATE FACILITY ID

const validateFacilityId = (id) => {

    const facilityId = Number(id);

    if (
        !Number.isInteger(facilityId) ||
        facilityId <= 0
    ) {
        return null;
    }

    return facilityId;
};


// CREATE FACILITY

export const createFacilityController = async (req, res) => {

    try {

        // Receive facility information from request body
        const facility = await createFacility(req.body);

        return res.status(201).json({

            success: true,
            message: "Facility created successfully.",
            data: facility

        });

    } catch (error) {

        return handleError(res, error);

    }
};


// GET ALL FACILITIES

export const getAllFacilitiesController = async (req, res) => {

    try {

        // Retrieve all facilities
        const facilities = await getAllFacilities();

        return res.status(200).json({

            success: true,
            message: "Facilities retrieved successfully.",
            data: facilities

        });

    } catch (error) {

        return handleError(res, error);

    }
};


// GET FACILITY BY ID

export const getFacilityByIdController = async (req, res) => {

    try {

        // Validate facility ID
        const facilityId = validateFacilityId(
            req.params.facilityId
        );

        if (!facilityId) {

            return res.status(400).json({

                success: false,
                message: "Invalid facility ID."

            });

        }

        // Retrieve facility
        const facility = await getFacilityById(facilityId);

        return res.status(200).json({

            success: true,
            message: "Facility retrieved successfully.",
            data: facility

        });

    } catch (error) {

        return handleError(res, error);

    }
};


// UPDATE FACILITY

export const updateFacilityController = async (req, res) => {

    try {

        // Validate facility ID
        const facilityId = validateFacilityId(
            req.params.facilityId
        );

        if (!facilityId) {

            return res.status(400).json({

                success: false,
                message: "Invalid facility ID."

            });

        }

        // Update facility information
        const facility = await updateFacility(
            facilityId,
            req.body
        );

        return res.status(200).json({

            success: true,
            message: "Facility updated successfully.",
            data: facility

        });

    } catch (error) {

        return handleError(res, error);

    }
};


// DEACTIVATE FACILITY

export const deactivateFacilityController = async (req, res) => {

    try {

        // Validate facility ID
        const facilityId = validateFacilityId(
            req.params.facilityId
        );

        if (!facilityId) {

            return res.status(400).json({

                success: false,
                message: "Invalid facility ID."

            });

        }

        // Deactivate facility
        const facility = await deactivateFacility(facilityId);

        return res.status(200).json({

            success: true,
            message: "Facility deactivated successfully.",
            data: facility

        });

    } catch (error) {

        return handleError(res, error);

    }
};