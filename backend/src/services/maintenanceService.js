import prisma from "../config/prisma.js";
import crypto from "crypto";

import { USER_ROLES } from "../utils/userRoles.js";

// Administrator roles.
const ADMIN_ROLES = [
    USER_ROLES.ADMIN_OFFICER,
    USER_ROLES.UNIVERSITY_MANAGEMENT
];

// Generate unique maintenance reference number.
const generateMaintenanceReference = () => {

    const date = new Date()
        .toISOString()
        .slice(0, 10)
        .replace(/-/g, "");

    const randomCode = crypto
        .randomBytes(3)
        .toString("hex")
        .toUpperCase();

    return `MR-${date}-${randomCode}`;
};

// Common relations returned with maintenance requests.
const maintenanceInclude = {
    reporter: {
        select: {
            userId: true,
            fullName: true,
            email: true,
            role: true
        }
    },

    technician: {
        select: {
            userId: true,
            fullName: true,
            email: true,
            role: true
        }
    },

    facility: true,
    asset: true
};

// CREATE MAINTENANCE REQUEST
export const createMaintenanceRequest = async (userId, requestData, image) => {

    const {
        category,
        description,
        facilityId,
        assetId
    } = requestData;

    // Check that at least one related resource exists.
    if (!facilityId && !assetId) {
        const error = new Error("A facility or asset is required.");
        error.code = "RESOURCE_REQUIRED";
        throw error;
    }

    // Check facility existence if provided.
    if (facilityId) {

        const facility = await prisma.facility.findUnique({
            where: {
                facilityId: Number(facilityId)
            }
        });

        if (!facility) {
            const error = new Error("Facility not found.");
            error.code = "FACILITY_NOT_FOUND";
            throw error;
        }
    }

    // Check asset existence if provided.
    if (assetId) {

        const asset = await prisma.asset.findUnique({
            where: {
                assetId: Number(assetId)
            }
        });

        if (!asset) {
            const error = new Error("Asset not found.");
            error.code = "ASSET_NOT_FOUND";
            throw error;
        }
    }

    // Generate a unique reference number.
    let referenceNumber;
    let existingRequest;

    do {
        referenceNumber = generateMaintenanceReference();

        existingRequest = await prisma.maintenanceRequest.findUnique({
            where: {
                referenceNumber
            }
        });

    } while (existingRequest);

    // Store image path if an image was uploaded.
    const imagePath = image
        ? `/uploads/maintenance/${image.filename}`
        : null;

    // Create request.
    const maintenanceRequest = await prisma.maintenanceRequest.create({

        data: {
            referenceNumber,
            category,
            description: description.trim(),
            imagePath,

            status: "SUBMITTED",

            reportedBy: userId,

            facilityId: facilityId
                ? Number(facilityId)
                : null,

            assetId: assetId
                ? Number(assetId)
                : null
        },

        include: maintenanceInclude
    });

    return maintenanceRequest;
};


// GET ALL MAINTENANCE REQUESTS
export const getAllMaintenanceRequests = async (user) => {

    let whereCondition = {};

    // Administrators can view all requests.
    if (ADMIN_ROLES.includes(user.role)) {

        whereCondition = {};

    }

    // Maintenance personnel can view their assigned requests.
    else if (user.role === USER_ROLES.MAINTENANCE_PERSONNEL) {

        whereCondition = {
            assignedTechnician: user.userId
        };

    }

    // Students and academic staff can view their own requests.
    else {

        whereCondition = {
            reportedBy: user.userId
        };
    }

    return await prisma.maintenanceRequest.findMany({

        where: whereCondition,

        include: maintenanceInclude,

        orderBy: {
            submittedAt: "desc"
        }
    });
};


// GET MAINTENANCE REQUEST BY ID
export const getMaintenanceRequestById = async (requestId, user) => {

    const maintenanceRequest = await prisma.maintenanceRequest.findUnique({

        where: {
            requestId: Number(requestId)
        },

        include: maintenanceInclude
    });

    if (!maintenanceRequest) {
        const error = new Error("Maintenance request not found.");
        error.code = "REQUEST_NOT_FOUND";
        throw error;
    }

    // Check access permissions.
    const isAdmin = ADMIN_ROLES.includes(user.role);

    const isOwner =
        maintenanceRequest.reportedBy === user.userId;

    const isAssignedTechnician =
        maintenanceRequest.assignedTechnician === user.userId &&
        user.role === USER_ROLES.MAINTENANCE_PERSONNEL;

    if (!isAdmin && !isOwner && !isAssignedTechnician) {
        const error = new Error("You are not authorized to view this request.");
        error.code = "FORBIDDEN";
        throw error;
    }

    return maintenanceRequest;
};


// ASSIGN MAINTENANCE PERSONNEL
export const assignMaintenanceRequest = async (
    requestId,
    technicianId
) => {

    // Check request existence.
    const maintenanceRequest = await prisma.maintenanceRequest.findUnique({

        where: {
            requestId: Number(requestId)
        }
    });

    if (!maintenanceRequest) {
        const error = new Error("Maintenance request not found.");
        error.code = "REQUEST_NOT_FOUND";
        throw error;
    }

    // Only submitted requests can be assigned.
    if (maintenanceRequest.status !== "SUBMITTED") {
        const error = new Error(
            "Only submitted requests can be assigned."
        );
        error.code = "INVALID_STATUS";
        throw error;
    }

    // Check technician existence and role.
    const technician = await prisma.user.findUnique({

        where: {
            userId: Number(technicianId)
        }
    });

    if (
        !technician ||
        technician.role !== USER_ROLES.MAINTENANCE_PERSONNEL ||
        !technician.isActive
    ) {
        const error = new Error(
            "Valid active maintenance personnel not found."
        );
        error.code = "INVALID_TECHNICIAN";
        throw error;
    }

    // Assign technician and update status.
    const updatedRequest = await prisma.maintenanceRequest.update({

        where: {
            requestId: Number(requestId)
        },

        data: {
            assignedTechnician: Number(technicianId),
            status: "ASSIGNED"
        },

        include: maintenanceInclude
    });

    return updatedRequest;
};


// UPDATE MAINTENANCE STATUS
export const updateMaintenanceStatus = async (
    requestId,
    user,
    newStatus
) => {

    const maintenanceRequest = await prisma.maintenanceRequest.findUnique({

        where: {
            requestId: Number(requestId)
        }
    });

    if (!maintenanceRequest) {
        const error = new Error("Maintenance request not found.");
        error.code = "REQUEST_NOT_FOUND";
        throw error;
    }

    // Only maintenance personnel can update work progress.
    if (user.role !== USER_ROLES.MAINTENANCE_PERSONNEL) {
        const error = new Error(
            "Only maintenance personnel can update request status."
        );
        error.code = "FORBIDDEN";
        throw error;
    }

    // Only the assigned technician can update the request.
    if (maintenanceRequest.assignedTechnician !== user.userId) {
        const error = new Error(
            "You are not assigned to this maintenance request."
        );
        error.code = "FORBIDDEN";
        throw error;
    }

    // Validate workflow transitions.
    const validTransitions = {
        ASSIGNED: "IN_PROGRESS",
        IN_PROGRESS: "COMPLETED"
    };

    if (validTransitions[maintenanceRequest.status] !== newStatus) {

        const error = new Error(
            `Cannot change status from ${maintenanceRequest.status} to ${newStatus}.`
        );

        error.code = "INVALID_STATUS";
        throw error;
    }

    // Prepare update data.
    const updateData = {
        status: newStatus
    };

    // Record completion time.
    if (newStatus === "COMPLETED") {
        updateData.completedAt = new Date();
    }

    // Update database.
    const updatedRequest = await prisma.maintenanceRequest.update({

        where: {
            requestId: Number(requestId)
        },

        data: updateData,

        include: maintenanceInclude
    });

    return updatedRequest;
};