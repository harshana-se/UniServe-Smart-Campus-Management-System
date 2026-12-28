// Validate booking request data before processing.

export const validateBooking = (req, res, next) => {
    try {

        const {
            facilityId,
            bookingDate,
            startTime,
            endTime,
            purpose
        } = req.body;

        // Check required fields.
        if (
            facilityId === undefined ||
            !bookingDate ||
            !startTime ||
            !endTime ||
            !purpose
        ) {
            return res.status(400).json({
                success: false,
                message: "All booking fields are required.",
                data: null
            });
        }

        // Facility ID must be a positive integer.
        if (
            !Number.isInteger(Number(facilityId)) ||
            Number(facilityId) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid facility ID.",
                data: null
            });
        }

        // Validate booking date format.
        if (
            typeof bookingDate !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(bookingDate)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking date format. Use YYYY-MM-DD.",
                data: null
            });
        }

        const parsedDate = new Date(`${bookingDate}T00:00:00.000Z`);

        if (
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== bookingDate
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking date.",
                data: null
            });
        }

        // Get current date in Sri Lankan time.
        const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Colombo",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(new Date());

        // Booking date cannot be in the past.
        if (bookingDate < today) {
            return res.status(400).json({
                success: false,
                message: "Booking date cannot be in the past.",
                data: null
            });
        }

        // Validate time format.
        const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;

        if (
            !timeRegex.test(startTime) ||
            !timeRegex.test(endTime)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid time format. Use HH:mm or HH:mm:ss.",
                data: null
            });
        }

        // Convert time into seconds for comparison.
        const convertToSeconds = (time) => {
            const [hours, minutes, seconds = "00"] = time.split(":");

            return (
                Number(hours) * 3600 +
                Number(minutes) * 60 +
                Number(seconds)
            );
        };

        // End time must be later than start time.
        if (
            convertToSeconds(endTime) <=
            convertToSeconds(startTime)
        ) {
            return res.status(400).json({
                success: false,
                message: "End time must be later than start time.",
                data: null
            });
        }

        // Purpose cannot contain only whitespace.
        if (
            typeof purpose !== "string" ||
            !purpose.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Booking purpose is required.",
                data: null
            });
        }

        // Continue to controller.
        next();

    } catch (error) {

        return res.status(400).json({
            success: false,
            message: "Invalid booking information.",
            data: null
        });

    }
};