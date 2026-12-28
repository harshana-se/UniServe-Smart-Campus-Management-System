import express from "express";

import {
    createBooking,
    getAllBookings,
    getBookingById,
    approveBooking,
    rejectBooking
} from "../controllers/bookingController.js";

import { protect, authorizeRoles } from "../middlewares/authMiddleware.js";

import { validateBooking } from "../validations/bookingValidation.js";


const router = express.Router();


// Create booking.
// Only students and academic staff can submit requests.
router.post(
    "/",
    protect,
    authorizeRoles("STUDENT", "ACADEMIC_STAFF"),
    validateBooking,
    createBooking
);


// Get all bookings.
// Regular users can see their own bookings.
// Administrators can see all bookings.
router.get(
    "/",
    protect,
    getAllBookings
);


// Get booking by ID.
router.get(
    "/:id",
    protect,
    getBookingById
);


// Approve booking.
// Only authorized administrators.
router.patch(
    "/:id/approve",
    protect,
    authorizeRoles(
        "ADMIN_OFFICER",
        "UNIVERSITY_MANAGEMENT",
        "SYSTEM_ADMIN"
    ),
    approveBooking
);


// Reject booking.
// Only authorized administrators.
router.patch(
    "/:id/reject",
    protect,
    authorizeRoles(
        "ADMIN_OFFICER",
        "UNIVERSITY_MANAGEMENT",
        "SYSTEM_ADMIN"
    ),
    rejectBooking
);


export default router;