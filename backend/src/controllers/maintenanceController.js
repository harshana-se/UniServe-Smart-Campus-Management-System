import * as maintenanceService from "../services/maintenanceService.js";


// CREATE MAINTENANCE REQUEST
export const createMaintenanceRequest = async (req, res) => {

    try {

        const userId = req.user.userId;

        const maintenanceRequest =
            await maintenanceService.createMaintenanceRequest(
                userId,
                req.body,
                req.file
            );

        return res.status(201).json({

            success: true,

            message: "Maintenance request submitted successfully.",

            data: maintenanceRequest
        });

    } catch (error) {

        console.error("Create Maintenance Request Error:", error);

        const statusCodes = {
            FACILITY_NOT_FOUND: 404,
            ASSET_NOT_FOUND: 404,
            RESOURCE_REQUIRED: 400
        };

        return res.status(statusCodes[error.code] || 500).json({

            success: false,

            message: error.message || "Failed to submit maintenance request."
        });
    }
};


// GET ALL MAINTENANCE REQUESTS
export const getAllMaintenanceRequests = async (req, res) => {

    try {

        const requests =
            await maintenanceService.getAllMaintenanceRequests(req.user);

        return res.status(200).json({

            success: true,

            message: "Maintenance requests retrieved successfully.",

            data: requests
        });

    } catch (error) {

        console.error("Get Maintenance Requests Error:", error);

        return res.status(500).json({

            success: false,

            message: "Failed to retrieve maintenance requests."
        });
    }
};


// GET MAINTENANCE REQUEST BY ID
export const getMaintenanceRequestById = async (req, res) => {

    try {

        const request =
            await maintenanceService.getMaintenanceRequestById(
                req.params.id,
                req.user
            );

        return res.status(200).json({

            success: true,

            message: "Maintenance request retrieved successfully.",

            data: request
        });

    } catch (error) {

        console.error("Get Maintenance Request Error:", error);

        const statusCodes = {
            REQUEST_NOT_FOUND: 404,
            FORBIDDEN: 403
        };

        return res.status(statusCodes[error.code] || 500).json({

            success: false,

            message: error.message || "Failed to retrieve maintenance request."
        });
    }
};


// ASSIGN MAINTENANCE PERSONNEL
export const assignMaintenanceRequest = async (req, res) => {

    try {

        const { technicianId } = req.body;

        const updatedRequest =
            await maintenanceService.assignMaintenanceRequest(
                req.params.id,
                technicianId
            );

        return res.status(200).json({

            success: true,

            message: "Maintenance personnel assigned successfully.",

            data: updatedRequest
        });

    } catch (error) {

        console.error("Assign Maintenance Request Error:", error);

        const statusCodes = {
            REQUEST_NOT_FOUND: 404,
            INVALID_STATUS: 400,
            INVALID_TECHNICIAN: 404
        };

        return res.status(statusCodes[error.code] || 500).json({

            success: false,

            message: error.message || "Failed to assign maintenance personnel."
        });
    }
};


// UPDATE MAINTENANCE STATUS
export const updateMaintenanceStatus = async (req, res) => {

    try {

        const { status } = req.body;

        const updatedRequest =
            await maintenanceService.updateMaintenanceStatus(
                req.params.id,
                req.user,
                status
            );

        return res.status(200).json({

            success: true,

            message: "Maintenance request status updated successfully.",

            data: updatedRequest
        });

    } catch (error) {

        console.error("Update Maintenance Status Error:", error);

        const statusCodes = {
            REQUEST_NOT_FOUND: 404,
            FORBIDDEN: 403,
            INVALID_STATUS: 400
        };

        return res.status(statusCodes[error.code] || 500).json({

            success: false,

            message: error.message || "Failed to update maintenance status."
        });
    }
};