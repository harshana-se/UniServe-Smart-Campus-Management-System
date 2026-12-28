import express from "express";

import {
    createFacilityController,
    getAllFacilitiesController,
    getFacilityByIdController,
    updateFacilityController,
    deactivateFacilityController
} from "../controllers/facilityController.js";

import {
    protect,
    authorizeRoles
} from "../middlewares/authMiddleware.js";


const router = express.Router();


// AUTHORIZATION

// Only authorized management users can manage facilities
const facilityManagers = authorizeRoles(
    "ADMIN_OFFICER",
    "UNIVERSITY_MANAGEMENT"
);


// FACILITY API ENDPOINTS

// CREATE FACILITY
router.post(
    "/",
    protect,
    facilityManagers,
    createFacilityController
);

// GET ALL FACILITIES
router.get(
    "/",
    protect,
    getAllFacilitiesController
);

// GET FACILITY BY ID
router.get(
    "/:facilityId",
    protect,
    getFacilityByIdController
);

// UPDATE FACILITY
router.patch(
    "/:facilityId",
    protect,
    facilityManagers,
    updateFacilityController
);

// DEACTIVATE FACILITY
router.patch(
    "/:facilityId/deactivate",
    protect,
    facilityManagers,
    deactivateFacilityController
);

export default router;