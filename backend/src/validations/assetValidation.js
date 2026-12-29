// Validate asset request bodies before database operations.
export const ASSET_CATEGORIES = [
    "COMPUTER",
    "LAPTOP",
    "PROJECTOR",
    "PRINTER",
    "FURNITURE",
    "NETWORK_EQUIPMENT",
    "LAB_EQUIPMENT",
    "OTHER"
];

export const ASSET_CONDITIONS = ["GOOD", "FAIR", "POOR", "DAMAGED"];
export const ASSET_STATUSES = [
    "AVAILABLE",
    "ASSIGNED",
    "UNDER_MAINTENANCE",
    "RETIRED"
];

const positiveInteger = (value) =>
    Number.isInteger(Number(value)) && Number(value) > 0;

export const validateCreateAsset = (req, res, next) => {
    const { assetName, category, location, condition, departmentId, purchaseDate } = req.body;

    if (![assetName, category, location, condition, departmentId].every(
        (value) => value !== undefined && value !== null && String(value).trim() !== ""
    )) {
        return res.status(400).json({
            success: false,
            message: "assetName, category, location, condition and departmentId are required.",
            data: null
        });
    }

    if (typeof assetName !== "string" || assetName.trim().length > 100) {
        return res.status(400).json({ success: false, message: "Asset name must be text up to 100 characters.", data: null });
    }
    if (!ASSET_CATEGORIES.includes(category)) {
        return res.status(400).json({ success: false, message: `Invalid category. Allowed: ${ASSET_CATEGORIES.join(", ")}.`, data: null });
    }
    if (typeof location !== "string" || location.trim().length > 150) {
        return res.status(400).json({ success: false, message: "A valid location (up to 150 characters) is required.", data: null });
    }
    if (!ASSET_CONDITIONS.includes(condition)) {
        return res.status(400).json({ success: false, message: `Invalid condition. Allowed: ${ASSET_CONDITIONS.join(", ")}.`, data: null });
    }
    if (!positiveInteger(departmentId)) {
        return res.status(400).json({ success: false, message: "departmentId must be a positive integer.", data: null });
    }
    if (purchaseDate !== undefined && purchaseDate !== null && purchaseDate !== "") {
        const date = new Date(`${purchaseDate}T00:00:00.000Z`);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(purchaseDate) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== purchaseDate) {
            return res.status(400).json({ success: false, message: "purchaseDate must be a valid YYYY-MM-DD date.", data: null });
        }
        if (date > new Date()) {
            return res.status(400).json({ success: false, message: "Purchase date cannot be in the future.", data: null });
        }
    }
    next();
};

export const validateUpdateAsset = (req, res, next) => {
    const allowed = ["assetName", "category", "location", "purchaseDate", "condition", "departmentId"];
    const keys = Object.keys(req.body);
    if (!keys.length || keys.some((key) => !allowed.includes(key))) {
        return res.status(400).json({ success: false, message: "Provide valid asset fields to update.", data: null });
    }
    if (req.body.category !== undefined && !ASSET_CATEGORIES.includes(req.body.category)) {
        return res.status(400).json({ success: false, message: "Invalid asset category.", data: null });
    }
    if (req.body.condition !== undefined && !ASSET_CONDITIONS.includes(req.body.condition)) {
        return res.status(400).json({ success: false, message: "Invalid asset condition.", data: null });
    }
    if (req.body.departmentId !== undefined && !positiveInteger(req.body.departmentId)) {
        return res.status(400).json({ success: false, message: "departmentId must be a positive integer.", data: null });
    }
    if (req.body.assetName !== undefined && (typeof req.body.assetName !== "string" || !req.body.assetName.trim() || req.body.assetName.length > 100)) {
        return res.status(400).json({ success: false, message: "Invalid asset name.", data: null });
    }
    if (req.body.location !== undefined && (typeof req.body.location !== "string" || !req.body.location.trim() || req.body.location.length > 150)) {
        return res.status(400).json({ success: false, message: "Invalid asset location.", data: null });
    }
    if (req.body.purchaseDate !== undefined && req.body.purchaseDate !== null) {
        const date = new Date(`${req.body.purchaseDate}T00:00:00.000Z`);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(req.body.purchaseDate) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== req.body.purchaseDate || date > new Date()) {
            return res.status(400).json({ success: false, message: "Invalid purchaseDate.", data: null });
        }
    }
    next();
};

export const validateAssetStatus = (req, res, next) => {
    if (!ASSET_STATUSES.includes(req.body.status)) {
        return res.status(400).json({ success: false, message: `Invalid status. Allowed: ${ASSET_STATUSES.join(", ")}.`, data: null });
    }
    next();
};

export const validateAssetTransfer = (req, res, next) => {
    const { toDepartmentId } = req.body;
    if (!positiveInteger(toDepartmentId)) {
        return res.status(400).json({ success: false, message: "toDepartmentId must be a positive integer.", data: null });
    }
    next();
};
