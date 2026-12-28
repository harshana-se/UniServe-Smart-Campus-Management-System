import * as bookingService from "../services/bookingService.js";


// CREATE BOOKING
export const createBooking = async (req, res) => {

    try {

        const booking = await bookingService.createBooking(
            req.user.userId,
            req.body
        );

        return res.status(201).json({

            success: true,

            message: "Booking request created successfully.",

            data: booking

        });

    } catch (error) {

        if (error.message === "FACILITY_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Facility not found.",
                data: null
            });
        }

        if (error.message === "FACILITY_NOT_AVAILABLE") {
            return res.status(400).json({
                success: false,
                message: "This facility is currently unavailable.",
                data: null
            });
        }

        if (error.message === "BOOKING_CONFLICT") {
            return res.status(409).json({
                success: false,
                message: "The selected time slot is unavailable.",
                data: null
            });
        }

        console.error("Create booking error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create booking.",
            data: null
        });

    }

};


// GET ALL BOOKINGS
export const getAllBookings = async (req, res) => {

    try {

        const bookings = await bookingService.getAllBookings(
            req.user
        );

        return res.status(200).json({

            success: true,

            message: "Bookings retrieved successfully.",

            data: bookings

        });

    } catch (error) {

        console.error("Get bookings error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve bookings.",
            data: null
        });

    }

};


// GET BOOKING BY ID
export const getBookingById = async (req, res) => {

    try {

        const booking = await bookingService.getBookingById(
            req.params.id
        );

        // Only owner or authorized administrator can view.
        const adminRoles = [
            "ADMIN_OFFICER",
            "UNIVERSITY_MANAGEMENT",
            "SYSTEM_ADMIN"
        ];

        if (
            booking.userId !== req.user.userId &&
            !adminRoles.includes(req.user.role)
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this booking.",
                data: null
            });
        }

        return res.status(200).json({

            success: true,

            message: "Booking retrieved successfully.",

            data: booking

        });

    } catch (error) {

        if (error.message === "BOOKING_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Booking not found.",
                data: null
            });
        }

        console.error("Get booking error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve booking.",
            data: null
        });

    }

};


// APPROVE BOOKING
export const approveBooking = async (req, res) => {

    try {

        const booking = await bookingService.approveBooking(
            req.params.id,
            req.user.userId
        );

        return res.status(200).json({

            success: true,

            message: "Booking approved successfully.",

            data: booking

        });

    } catch (error) {

        if (error.message === "BOOKING_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Booking not found.",
                data: null
            });
        }

        if (error.message === "BOOKING_NOT_PENDING") {
            return res.status(400).json({
                success: false,
                message: "Only pending bookings can be approved.",
                data: null
            });
        }

        if (error.message === "FACILITY_NOT_AVAILABLE") {
            return res.status(400).json({
                success: false,
                message: "The facility is no longer available.",
                data: null
            });
        }

        if (error.message === "BOOKING_CONFLICT") {
            return res.status(409).json({
                success: false,
                message: "Another approved booking already occupies this time slot.",
                data: null
            });
        }

        if (error.code === "P2034") {
            return res.status(409).json({
                success: false,
                message: "A concurrent booking update occurred. Please retry.",
                data: null
            });
        }

        console.error("Approve booking error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to approve booking.",
            data: null
        });

    }

};


// REJECT BOOKING
export const rejectBooking = async (req, res) => {

    try {

        const booking = await bookingService.rejectBooking(
            req.params.id,
            req.user.userId
        );

        return res.status(200).json({

            success: true,

            message: "Booking rejected successfully.",

            data: booking

        });

    } catch (error) {

        if (error.message === "BOOKING_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Booking not found.",
                data: null
            });
        }

        if (error.message === "BOOKING_NOT_PENDING") {
            return res.status(400).json({
                success: false,
                message: "Only pending bookings can be rejected.",
                data: null
            });
        }

        console.error("Reject booking error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to reject booking.",
            data: null
        });

    }

};