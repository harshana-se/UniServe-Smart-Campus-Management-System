import express from "express";

import {
    createMaintenanceRequest,
    getAllMaintenanceRequests,
    getMaintenanceRequestById,
    assignMaintenanceRequest,
    updateMaintenanceStatus
} from "../controllers/maintenanceController.js";

import {
    validateMaintenanceRequest,
    validateMaintenanceAssignment,
    validateMaintenanceStatus
} from "../validations/maintenanceValidation.js";

import {
    uploadMaintenanceImage
} from "../middlewares/uploadMiddleware.js";

import {
    protect,
    authorizeRoles
} from "../middlewares/authMiddleware.js";

import { USER_ROLES } from "../utils/userRoles.js";

const router = express.Router();


// Administrator roles.
const ADMIN_ROLES = [
    USER_ROLES.ADMIN_OFFICER,
    USER_ROLES.UNIVERSITY_MANAGEMENT
];


// 1. Submit maintenance request.
router.post(
    "/",
    protect,
    authorizeRoles(
        USER_ROLES.STUDENT,
        USER_ROLES.ACADEMIC_STAFF
    ),
    uploadMaintenanceImage,
    validateMaintenanceRequest,
    createMaintenanceRequest
);


// 2. Retrieve maintenance requests.
router.get(
    "/",
    protect,
    getAllMaintenanceRequests
);


// 3. Retrieve a specific maintenance request.
router.get(
    "/:id",
    protect,
    getMaintenanceRequestById
);


// 4. Assign maintenance personnel.
router.patch(
    "/:id/assign",
    protect,
    authorizeRoles(...ADMIN_ROLES),
    validateMaintenanceAssignment,
    assignMaintenanceRequest
);


// 5. Update maintenance status.
router.patch(
    "/:id/status",
    protect,
    authorizeRoles(USER_ROLES.MAINTENANCE_PERSONNEL),
    validateMaintenanceStatus,
    updateMaintenanceStatus
);


export default router;