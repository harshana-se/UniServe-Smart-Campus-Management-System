import express from "express";
import {
    createAssetController, getAllAssetsController, getAssetByIdController,
    updateAssetController, updateAssetStatusController, transferAssetController,
    getAssetReportController
} from "../controllers/assetController.js";
import { protect, authorizeRoles } from "../middlewares/authMiddleware.js";
import {
    validateCreateAsset, validateUpdateAsset, validateAssetStatus, validateAssetTransfer
} from "../validations/assetValidation.js";
import { USER_ROLES } from "../utils/userRoles.js";

const router = express.Router();

// Asset management is restricted to authorized administrative roles.
const assetManagers = authorizeRoles(
    USER_ROLES.ADMIN_OFFICER,
    USER_ROLES.UNIVERSITY_MANAGEMENT,
    USER_ROLES.SYSTEM_ADMIN
);

// All asset endpoints require a valid, active user session.
router.use(protect);

// Keep the fixed report route before /:assetId to avoid route conflicts.
router.get("/reports/inventory", assetManagers, getAssetReportController);
router.post("/", assetManagers, validateCreateAsset, createAssetController);
router.get("/", getAllAssetsController);
router.get("/:assetId", getAssetByIdController);
router.patch("/:assetId", assetManagers, validateUpdateAsset, updateAssetController);
router.patch("/:assetId/status", assetManagers, validateAssetStatus, updateAssetStatusController);
router.post("/:assetId/transfers", assetManagers, validateAssetTransfer, transferAssetController);

export default router;
