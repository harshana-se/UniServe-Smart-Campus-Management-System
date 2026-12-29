import prisma from "../config/prisma.js";
import { ASSET_STATUSES } from "../validations/assetValidation.js";

// Relations consistently returned by asset endpoints.
const assetInclude = {
    department: { select: { departmentId: true, departmentName: true, location: true } }
};

const fail = (message, code) => {
    const error = new Error(message);
    error.code = code;
    throw error;
};

const parseId = (id) => {
    const value = Number(id);
    if (!Number.isInteger(value) || value <= 0) fail("Invalid asset ID.", "BAD_ID");
    return value;
};

// CREATE ASSET
export const createAsset = async (input) => {
    const departmentId = Number(input.departmentId);
    const department = await prisma.department.findUnique({ where: { departmentId } });
    if (!department) fail("Department not found.", "DEPARTMENT_NOT_FOUND");

    return prisma.asset.create({
        data: {
            assetName: input.assetName.trim(),
            category: input.category,
            location: input.location.trim(),
            purchaseDate: input.purchaseDate ? new Date(`${input.purchaseDate}T00:00:00.000Z`) : null,
            condition: input.condition,
            status: "AVAILABLE",
            departmentId
        },
        include: assetInclude
    });
};

// GET ASSETS with optional category/status/department/search filters.
export const getAllAssets = async (filters = {}) => {
    const where = {};
    if (filters.category) where.category = filters.category;
    if (filters.status) where.status = filters.status;
    if (filters.departmentId) where.departmentId = Number(filters.departmentId);
    if (filters.search) {
        where.OR = [
            { assetName: { contains: filters.search, mode: "insensitive" } },
            { location: { contains: filters.search, mode: "insensitive" } }
        ];
    }
    return prisma.asset.findMany({
        where,
        include: assetInclude,
        orderBy: { assetId: "asc" }
    });
};

// GET ONE ASSET with transfer and maintenance history.
export const getAssetById = async (id) => {
    const assetId = parseId(id);
    const asset = await prisma.asset.findUnique({
        where: { assetId },
        include: {
            ...assetInclude,
            transfers: {
                orderBy: { transferDate: "desc" },
                include: {
                    fromDepartment: { select: { departmentId: true, departmentName: true } },
                    toDepartment: { select: { departmentId: true, departmentName: true } },
                    recorder: { select: { userId: true, fullName: true } }
                }
            },
            maintenanceRequests: {
                orderBy: { submittedAt: "desc" },
                select: {
                    requestId: true, referenceNumber: true, category: true,
                    description: true, status: true, submittedAt: true, completedAt: true
                }
            }
        }
    });
    if (!asset) fail("Asset not found.", "ASSET_NOT_FOUND");
    return asset;
};

// UPDATE descriptive fields only. Department changes must use the transfer endpoint.
export const updateAsset = async (id, input) => {
    const assetId = parseId(id);
    const current = await prisma.asset.findUnique({ where: { assetId } });
    if (!current) fail("Asset not found.", "ASSET_NOT_FOUND");
    if (current.status === "RETIRED") fail("Retired assets cannot be modified.", "ASSET_RETIRED");

    const data = { ...input };
    if (data.assetName !== undefined) data.assetName = data.assetName.trim();
    if (data.location !== undefined) data.location = data.location.trim();
    if (data.purchaseDate) data.purchaseDate = new Date(`${data.purchaseDate}T00:00:00.000Z`);
    if (data.purchaseDate === "") data.purchaseDate = null;

    return prisma.asset.update({ where: { assetId }, data, include: assetInclude });
};

// Enforce the asset lifecycle; retired is a terminal state.
export const updateAssetStatus = async (id, newStatus) => {
    const assetId = parseId(id);
    const current = await prisma.asset.findUnique({ where: { assetId } });
    if (!current) fail("Asset not found.", "ASSET_NOT_FOUND");
    const transitions = {
        AVAILABLE: ["ASSIGNED", "UNDER_MAINTENANCE", "RETIRED"],
        ASSIGNED: ["AVAILABLE", "UNDER_MAINTENANCE", "RETIRED"],
        UNDER_MAINTENANCE: ["AVAILABLE", "RETIRED"],
        RETIRED: []
    };
    if (!ASSET_STATUSES.includes(newStatus) || !transitions[current.status]?.includes(newStatus)) {
        fail(`Status transition from ${current.status} to ${newStatus} is not allowed.`, "INVALID_STATUS");
    }
    return prisma.asset.update({ where: { assetId }, data: { status: newStatus }, include: assetInclude });
};

// Record the transfer and change the current department atomically.
export const transferAsset = async (id, toDepartmentId, recordedBy, remarks) => {
    const assetId = parseId(id);
    const destinationId = Number(toDepartmentId);
    return prisma.$transaction(async (tx) => {
        const asset = await tx.asset.findUnique({ where: { assetId } });
        if (!asset) fail("Asset not found.", "ASSET_NOT_FOUND");
        if (asset.status === "RETIRED") fail("Retired assets cannot be transferred.", "ASSET_RETIRED");
        if (asset.departmentId === destinationId) fail("Asset already belongs to this department.", "SAME_DEPARTMENT");

        const destination = await tx.department.findUnique({ where: { departmentId: destinationId } });
        if (!destination) fail("Destination department not found.", "DEPARTMENT_NOT_FOUND");
        const recorder = await tx.user.findUnique({ where: { userId: recordedBy }, select: { userId: true, isActive: true } });
        if (!recorder?.isActive) fail("Active recording user not found.", "USER_NOT_FOUND");

        const transfer = await tx.assetTransfer.create({
            data: {
                assetId,
                fromDepartmentId: asset.departmentId,
                toDepartmentId: destinationId,
                recordedBy,
                remarks: typeof remarks === "string" && remarks.trim() ? remarks.trim() : null
            }
        });
        const updatedAsset = await tx.asset.update({
            where: { assetId },
            data: { departmentId: destinationId },
            include: assetInclude
        });
        return { asset: updatedAsset, transfer };
    });
};

// Inventory report grouped by current lifecycle status and category.
export const getAssetReport = async () => {
    const [total, byStatus, byCategory, byDepartment] = await Promise.all([
        prisma.asset.count(),
        prisma.asset.groupBy({ by: ["status"], _count: { _all: true } }),
        prisma.asset.groupBy({ by: ["category"], _count: { _all: true } }),
        prisma.asset.groupBy({ by: ["departmentId"], _count: { _all: true } })
    ]);
    return { totalAssets: total, byStatus, byCategory, byDepartment };
};
