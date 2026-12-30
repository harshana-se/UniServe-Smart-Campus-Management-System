import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

import prisma from "./config/prisma.js";
import { validateEnvironment } from "./config/validateEnv.js";
import authRoutes from "./routes/authRoutes.js";
import facilityRoutes from "./routes/facilityRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import maintenanceRoutes from "./routes/maintenanceRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import assetRoutes from "./routes/assetRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

validateEnvironment();

const app = express();
const PORT = Number(process.env.PORT);
const backendDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectDirectory = path.resolve(backendDirectory, "../..");
const frontendDirectory = path.join(projectDirectory, "frontend");
const uploadDirectory = path.join(projectDirectory, "backend/uploads");

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//static files for maintenance images
app.use("/uploads", express.static(uploadDirectory));

// Serve the HTML/CSS/JavaScript frontend from the backend for local deployment.
app.use(express.static(frontendDirectory));

// Welcome route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to UniServe Smart Campus Management System API",
  });
});

// Health check
app.get("/api/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: "UniServe Backend is running",
      database: "Connected",
      timestamp: new Date(),
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
      database: "Disconnected",
    });
  }
});

// Authentication routes
app.use("/api/auth", authRoutes);

// User Management routes
app.use("/api/users", userRoutes);

// Facility routes
app.use("/api/facilities", facilityRoutes);

// Booking routes
app.use("/api/bookings", bookingRoutes);

// Maintenance routes
app.use("/api/maintenance", maintenanceRoutes);

// Asset and inventory management routes
app.use("/api/assets", assetRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api", notificationRoutes);

// Return the single-page application for browser navigation paths.
app.get("/{*path}", (req, res, next) => {
  if (req.path.startsWith("/api/")) {
    return next();
  }
  return res.sendFile(path.join(frontendDirectory, "index.html"));
});

// JSON response for unknown API routes.
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found.",
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log("--------------------------------------");
  console.log("UniServe Backend Server Started");
  console.log(`Server URL: http://localhost:${PORT}`);
  console.log("--------------------------------------");
});

// Graceful shutdown
const shutdown = async () => {
  console.log("Shutting down server...");

  server.close(async () => {
    await prisma.$disconnect();
    console.log("Database disconnected.");
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
