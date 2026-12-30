// Supported maintenance categories.
export const MAINTENANCE_CATEGORIES = [
    "ELECTRICAL",
    "PLUMBING",
    "NETWORK_IT",
    "FURNITURE_EQUIPMENT",
    "BUILDING_MAINTENANCE"
];

// Validate new maintenance request.
export const validateMaintenanceRequest = (req, res, next) => {

    const {
        category,
        description,
        facilityId,
        assetId
    } = req.body;

    // Validate category.
    if (
        !category ||
        !MAINTENANCE_CATEGORIES.includes(category)
    ) {
        return res.status(400).json({
            success: false,
            message: "Please provide a valid maintenance category."
        });
    }

    // Description is mandatory.
    if (
        typeof description !== "string" ||
        !description.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "Maintenance description is required."
        });
    }

    // At least one facility or asset must be provided.
    if (
        (facilityId === undefined || facilityId === "") &&
        (assetId === undefined || assetId === "")
    ) {
        return res.status(400).json({
            success: false,
            message: "Please provide a facility ID or asset ID."
        });
    }

    // The design requires exactly one resource reference for a maintenance issue.
    if (
        facilityId !== undefined && facilityId !== "" &&
        assetId !== undefined && assetId !== ""
    ) {
        return res.status(400).json({
            success: false,
            message: "Please provide either a facility or an asset, not both."
        });
    }

    // Validate facility ID if provided.
    if (
        facilityId !== undefined &&
        facilityId !== "" &&
        (!Number.isInteger(Number(facilityId)) || Number(facilityId) <= 0)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid facility ID."
        });
    }

    // Validate asset ID if provided.
    if (
        assetId !== undefined &&
        assetId !== "" &&
        (!Number.isInteger(Number(assetId)) || Number(assetId) <= 0)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid asset ID."
        });
    }

    next();
};

// Validate technician assignment.
export const validateMaintenanceAssignment = (req, res, next) => {

    const { technicianId } = req.body;

    if (
        technicianId === undefined ||
        !Number.isInteger(Number(technicianId)) ||
        Number(technicianId) <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: "A valid technician ID is required."
        });
    }

    next();
};

// Validate maintenance status.
export const validateMaintenanceStatus = (req, res, next) => {

    const allowedStatuses = [
        "IN_PROGRESS",
        "COMPLETED"
    ];

    const { status } = req.body;

    if (!status || !allowedStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid maintenance status."
        });
    }

    next();
};