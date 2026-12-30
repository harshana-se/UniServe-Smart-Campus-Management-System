import express from "express";
import { protect, authorizeRoles } from "../middlewares/authMiddleware.js";
import { USER_ROLES } from "../utils/userRoles.js";
import prisma from "../config/prisma.js";

const router = express.Router();
router.use(protect);

router.get(
  "/overview",
  authorizeRoles(
    USER_ROLES.ADMIN_OFFICER,
    USER_ROLES.UNIVERSITY_MANAGEMENT,
    USER_ROLES.SYSTEM_ADMIN,
    USER_ROLES.MAINTENANCE_PERSONNEL,
    USER_ROLES.STUDENT,
    USER_ROLES.ACADEMIC_STAFF,
  ),
  async (req, res) => {
    try {
      // Regular users receive only their own booking and maintenance records.
      const isPrivileged = [
        USER_ROLES.ADMIN_OFFICER,
        USER_ROLES.UNIVERSITY_MANAGEMENT,
        USER_ROLES.SYSTEM_ADMIN,
        USER_ROLES.MAINTENANCE_PERSONNEL,
      ].includes(req.user.role);
      const bookingWhere = isPrivileged ? {} : { userId: req.user.userId };
      const maintenanceWhere = isPrivileged
        ? {}
        : req.user.role === USER_ROLES.MAINTENANCE_PERSONNEL
          ? { assignedTechnician: req.user.userId }
          : { reportedBy: req.user.userId };
      const [
        facilities,
        availableFacilities,
        pendingBookings,
        approvedBookings,
        pendingMaintenance,
        assignedMaintenance,
        completedMaintenance,
        assets,
        underMaintenanceAssets,
        retiredAssets,
      ] = await Promise.all([
        prisma.facility.count(),
        prisma.facility.count({ where: { isAvailable: true } }),
        prisma.booking.count({ where: { ...bookingWhere, status: "PENDING" } }),
        prisma.booking.count({
          where: { ...bookingWhere, status: "APPROVED" },
        }),
        prisma.maintenanceRequest.count({
          where: { ...maintenanceWhere, status: "SUBMITTED" },
        }),
        prisma.maintenanceRequest.count({
          where: {
            ...maintenanceWhere,
            status: { in: ["ASSIGNED", "IN_PROGRESS"] },
          },
        }),
        prisma.maintenanceRequest.count({
          where: { ...maintenanceWhere, status: "COMPLETED" },
        }),
        prisma.asset.count(),
        prisma.asset.count({ where: { status: "UNDER_MAINTENANCE" } }),
        prisma.asset.count({ where: { status: "RETIRED" } }),
      ]);

      const [recentBookings, recentMaintenance, assetStatus] =
        await Promise.all([
          prisma.booking.findMany({
            where: bookingWhere,
            take: 5,
            orderBy: { requestedAt: "desc" },
            include: { facility: true, user: { select: { fullName: true } } },
          }),
          prisma.maintenanceRequest.findMany({
            where: maintenanceWhere,
            take: 5,
            orderBy: { submittedAt: "desc" },
            include: { reporter: { select: { fullName: true } } },
          }),
          prisma.asset.groupBy({
            by: ["status"],
            _count: { _all: true },
          }),
        ]);

      res.status(200).json({
        success: true,
        data: {
          totalFacilities: facilities,
          availableFacilities,
          pendingBookings,
          approvedBookings,
          pendingMaintenance,
          assignedMaintenance,
          completedMaintenance,
          totalAssets: assets,
          underMaintenanceAssets,
          retiredAssets,
          recentBookings,
          recentMaintenance,
          assetStatus,
        },
      });
    } catch (error) {
      console.error("Dashboard overview error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to retrieve dashboard statistics.",
      });
    }
  },
);

export default router;
