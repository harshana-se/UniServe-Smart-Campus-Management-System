import prisma from "../config/prisma.js";

import { randomBytes } from "crypto";


// Generate a unique booking reference.
const generateBookingReference = () => {

    const randomCode = randomBytes(4)
        .toString("hex")
        .toUpperCase();

    return `BK-${Date.now()}-${randomCode}`;
};


// Convert time string into a Date object.
// Prisma uses DateTime for PostgreSQL TIME fields.
const convertTimeToDate = (time) => {

    const normalizedTime = time.length === 5
        ? `${time}:00`
        : time;

    return new Date(
        `1970-01-01T${normalizedTime}.000Z`
    );
};


// Check whether an approved booking overlaps.
const checkBookingConflict = async (
    db,
    facilityId,
    bookingDate,
    startTime,
    endTime,
    excludeBookingId = undefined
) => {

    const conflict = await db.booking.findFirst({

        where: {

            facilityId,

            bookingDate,

            status: "APPROVED",

            // Ignore the current booking during approval.
            ...(excludeBookingId
                ? {
                    bookingId: {
                        not: excludeBookingId
                    }
                }
                : {}),

            // Overlap condition:
            // Existing start < requested end
            // Existing end > requested start.
            startTime: {
                lt: endTime
            },

            endTime: {
                gt: startTime
            }

        }

    });

    return Boolean(conflict);
};


// CREATE BOOKING
export const createBooking = async (userId, bookingData) => {

    const {
        facilityId,
        bookingDate,
        startTime,
        endTime,
        purpose
    } = bookingData;

    // Check whether facility exists and is available.
    const facility = await prisma.facility.findUnique({

        where: {
            facilityId: Number(facilityId)
        }

    });

    if (!facility) {
        throw new Error("FACILITY_NOT_FOUND");
    }

    if (!facility.isAvailable) {
        throw new Error("FACILITY_NOT_AVAILABLE");
    }

    const parsedDate = new Date(
        `${bookingDate}T00:00:00.000Z`
    );

    const parsedStartTime = convertTimeToDate(startTime);

    const parsedEndTime = convertTimeToDate(endTime);

    // Check existing approved bookings.
    const conflict = await checkBookingConflict(
        prisma,
        Number(facilityId),
        parsedDate,
        parsedStartTime,
        parsedEndTime
    );

    if (conflict) {
        throw new Error("BOOKING_CONFLICT");
    }

    // Create booking with PENDING status.
    const booking = await prisma.booking.create({

        data: {

            bookingReference: generateBookingReference(),

            bookingDate: parsedDate,

            startTime: parsedStartTime,

            endTime: parsedEndTime,

            purpose: purpose.trim(),

            status: "PENDING",

            userId: Number(userId),

            facilityId: Number(facilityId)

        },

        include: {

            facility: true,

            user: {
                select: {
                    userId: true,
                    fullName: true,
                    email: true,
                    role: true
                }
            }

        }

    });

    return booking;

};


// GET ALL BOOKINGS
export const getAllBookings = async (user) => {

    const adminRoles = [
        "ADMIN_OFFICER",
        "UNIVERSITY_MANAGEMENT",
        "SYSTEM_ADMIN"
    ];

    // Administrators can view all bookings.
    // Students and academic staff can view their own bookings.
    const where = adminRoles.includes(user.role)
        ? {}
        : {
            userId: Number(user.userId)
        };

    const bookings = await prisma.booking.findMany({

        where,

        include: {

            facility: true,

            user: {
                select: {
                    userId: true,
                    fullName: true,
                    email: true,
                    role: true
                }
            },

            approver: {
                select: {
                    userId: true,
                    fullName: true
                }
            }

        },

        orderBy: {
            requestedAt: "desc"
        }

    });

    return bookings;

};


// GET BOOKING BY ID
export const getBookingById = async (bookingId) => {

    const booking = await prisma.booking.findUnique({

        where: {
            bookingId: Number(bookingId)
        },

        include: {

            facility: true,

            user: {
                select: {
                    userId: true,
                    fullName: true,
                    email: true,
                    role: true
                }
            },

            approver: {
                select: {
                    userId: true,
                    fullName: true
                }
            }

        }

    });

    if (!booking) {
        throw new Error("BOOKING_NOT_FOUND");
    }

    return booking;

};


// APPROVE BOOKING
export const approveBooking = async (bookingId, adminId) => {

    return await prisma.$transaction(async (tx) => {

        // Retrieve booking.
        const booking = await tx.booking.findUnique({

            where: {
                bookingId: Number(bookingId)
            }

        });

        if (!booking) {
            throw new Error("BOOKING_NOT_FOUND");
        }

        // Only pending bookings can be approved.
        if (booking.status !== "PENDING") {
            throw new Error("BOOKING_NOT_PENDING");
        }

        // Recheck facility availability.
        const facility = await tx.facility.findUnique({

            where: {
                facilityId: booking.facilityId
            }

        });

        if (!facility || !facility.isAvailable) {
            throw new Error("FACILITY_NOT_AVAILABLE");
        }

        // Recheck overlapping approved bookings.
        const conflict = await checkBookingConflict(
            tx,
            booking.facilityId,
            booking.bookingDate,
            booking.startTime,
            booking.endTime,
            booking.bookingId
        );

        if (conflict) {
            throw new Error("BOOKING_CONFLICT");
        }

        // Update booking status.
        const updatedBooking = await tx.booking.update({

            where: {
                bookingId: booking.bookingId
            },

            data: {

                status: "APPROVED",

                approvedBy: Number(adminId)

            },

            include: {
                facility: true
            }

        });

        return updatedBooking;

    }, {
        isolationLevel: "Serializable"
    });

};


// REJECT BOOKING
export const rejectBooking = async (bookingId, adminId) => {

    const booking = await prisma.booking.findUnique({

        where: {
            bookingId: Number(bookingId)
        }

    });

    if (!booking) {
        throw new Error("BOOKING_NOT_FOUND");
    }

    if (booking.status !== "PENDING") {
        throw new Error("BOOKING_NOT_PENDING");
    }

    const updatedBooking = await prisma.booking.update({

        where: {
            bookingId: Number(bookingId)
        },

        data: {

            status: "REJECTED",

            approvedBy: Number(adminId)

        },

        include: {
            facility: true
        }

    });

    return updatedBooking;

};