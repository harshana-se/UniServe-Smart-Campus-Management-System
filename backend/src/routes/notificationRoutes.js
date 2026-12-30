import express from "express";
import { protect, authorizeRoles } from "../middlewares/authMiddleware.js";
import { USER_ROLES } from "../utils/userRoles.js";
import prisma from "../config/prisma.js";

const router = express.Router();
// Protected reference endpoint used by the frontend for department selectors.
router.get("/departments", protect, async (req, res) => {
  const departments = await prisma.department.findMany({
    orderBy: { departmentName: "asc" },
  });
  res.status(200).json({ success: true, data: departments });
});

const announcementManagers = authorizeRoles(
  USER_ROLES.ADMIN_OFFICER,
  USER_ROLES.UNIVERSITY_MANAGEMENT,
  USER_ROLES.SYSTEM_ADMIN,
);

router.get("/notifications", protect, async (req, res) => {
  const notifications = await prisma.notification.findMany({
    where: { userId: req.user.userId },
    orderBy: { createdAt: "desc" },
  });
  res.status(200).json({ success: true, data: notifications });
});

router.patch("/notifications/:id/read", protect, async (req, res) => {
  const notificationId = Number(req.params.id);
  if (!Number.isInteger(notificationId) || notificationId <= 0) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid notification ID." });
  }
  const notification = await prisma.notification.findFirst({
    where: { notificationId, userId: req.user.userId },
  });
  if (!notification) {
    return res
      .status(404)
      .json({ success: false, message: "Notification not found." });
  }
  const updated = await prisma.notification.update({
    where: { notificationId },
    data: { isRead: true },
  });
  res.status(200).json({ success: true, data: updated });
});

router.get("/announcements", protect, async (req, res) => {
  const announcements = await prisma.announcement.findMany({
    where: {
      OR: [{ expiryDate: null }, { expiryDate: { gte: new Date() } }],
    },
    orderBy: { publishedAt: "desc" },
  });
  res.status(200).json({ success: true, data: announcements });
});

router.post(
  "/announcements",
  protect,
  announcementManagers,
  async (req, res) => {
    const { title, content, expiryDate } = req.body;
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof content !== "string" ||
      !content.trim()
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Title and content are required." });
    }
    let parsedExpiry = null;
    if (expiryDate) {
      parsedExpiry = new Date(`${expiryDate}T00:00:00.000Z`);
      if (Number.isNaN(parsedExpiry.getTime())) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid expiryDate." });
      }
    }
    const announcement = await prisma.announcement.create({
      data: {
        title: title.trim(),
        content: content.trim(),
        expiryDate: parsedExpiry,
        publishedBy: req.user.userId,
      },
    });
    res.status(201).json({ success: true, data: announcement });
  },
);

export default router;
