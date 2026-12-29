import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../src/config/prisma.js";

const run = async () => {
    const { SYSTEM_ADMIN_NAME, SYSTEM_ADMIN_EMAIL, SYSTEM_ADMIN_PASSWORD } = process.env;
    if (!SYSTEM_ADMIN_NAME || !SYSTEM_ADMIN_EMAIL || !SYSTEM_ADMIN_PASSWORD) {
        throw new Error("Set SYSTEM_ADMIN_NAME, SYSTEM_ADMIN_EMAIL and SYSTEM_ADMIN_PASSWORD before seeding.");
    }
    if (SYSTEM_ADMIN_PASSWORD.length < 12) {
        throw new Error("SYSTEM_ADMIN_PASSWORD must contain at least 12 characters.");
    }

    const email = SYSTEM_ADMIN_EMAIL.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
        console.log("A user with the configured administrator email already exists; no account was changed.");
        return;
    }

    const passwordHash = await bcrypt.hash(SYSTEM_ADMIN_PASSWORD, 12);
    await prisma.user.create({
        data: {
            fullName: SYSTEM_ADMIN_NAME.trim(),
            email,
            passwordHash,
            role: "SYSTEM_ADMIN",
            isActive: true
        }
    });
    console.log(`Initial SYSTEM_ADMIN account created for ${email}. Change its password after first login.`);
};

run()
    .catch((error) => {
        console.error("Administrator seed failed:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
