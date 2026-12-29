import * as assetService from "../services/assetService.js";

// Convert known business errors to suitable HTTP responses.
const statusFor = (code) => ({
    BAD_ID: 400,
    INVALID_STATUS: 400,
    ASSET_NOT_FOUND: 404,
    DEPARTMENT_NOT_FOUND: 404,
    USER_NOT_FOUND: 404,
    SAME_DEPARTMENT: 409,
    ASSET_RETIRED: 409
}[code] || 500);

const handleError = (res, error, label) => {
    console.error(`${label}:`, error);
    return res.status(statusFor(error.code)).json({
        success: false,
        message: statusFor(error.code) === 500 ? "Internal server error." : error.message,
        data: null
    });
};

// POST /api/assets
export const createAssetController = async (req, res) => {
    try {
        const asset = await assetService.createAsset(req.body);
        return res.status(201).json({ success: true, message: "Asset registered successfully.", data: asset });
    } catch (error) { return handleError(res, error, "Create asset error"); }
};

// GET /api/assets
export const getAllAssetsController = async (req, res) => {
    try {
        const filters = {
            category: req.query.category,
            status: req.query.status,
            departmentId: req.query.departmentId,
            search: req.query.search?.trim()
        };
        if (filters.departmentId && (!Number.isInteger(Number(filters.departmentId)) || Number(filters.departmentId) <= 0)) {
            return res.status(400).json({ success: false, message: "Invalid departmentId.", data: null });
        }
        const assets = await assetService.getAllAssets(filters);
        return res.status(200).json({ success: true, message: "Assets retrieved successfully.", count: assets.length, data: assets });
    } catch (error) { return handleError(res, error, "Get assets error"); }
};

// GET /api/assets/reports/inventory
export const getAssetReportController = async (req, res) => {
    try {
        const report = await assetService.getAssetReport();
        return res.status(200).json({ success: true, message: "Inventory report retrieved successfully.", data: report });
    } catch (error) { return handleError(res, error, "Asset report error"); }
};

// GET /api/assets/:assetId
export const getAssetByIdController = async (req, res) => {
    try {
        const asset = await assetService.getAssetById(req.params.assetId);
        return res.status(200).json({ success: true, message: "Asset retrieved successfully.", data: asset });
    } catch (error) { return handleError(res, error, "Get asset error"); }
};

// PATCH /api/assets/:assetId
export const updateAssetController = async (req, res) => {
    try {
        const asset = await assetService.updateAsset(req.params.assetId, req.body);
        return res.status(200).json({ success: true, message: "Asset updated successfully.", data: asset });
    } catch (error) { return handleError(res, error, "Update asset error"); }
};

// PATCH /api/assets/:assetId/status
export const updateAssetStatusController = async (req, res) => {
    try {
        const asset = await assetService.updateAssetStatus(req.params.assetId, req.body.status);
        return res.status(200).json({ success: true, message: "Asset status updated successfully.", data: asset });
    } catch (error) { return handleError(res, error, "Update asset status error"); }
};

// POST /api/assets/:assetId/transfers
export const transferAssetController = async (req, res) => {
    try {
        const result = await assetService.transferAsset(
            req.params.assetId, req.body.toDepartmentId, req.user.userId, req.body.remarks
        );
        return res.status(201).json({ success: true, message: "Asset transferred successfully.", data: result });
    } catch (error) { return handleError(res, error, "Transfer asset error"); }
};
