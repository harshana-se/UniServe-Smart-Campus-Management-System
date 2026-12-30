// Load environment variables
import "dotenv/config";

// Import Prisma Client
import { PrismaClient } from "../../generated/prisma/client.js";

// Import PostgreSQL adapter
import { PrismaPg } from "@prisma/adapter-pg";

// Check database connection string
if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not defined in .env file");
}

// Create PostgreSQL adapter
const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL
});

// Create a single Prisma Client instance
const prisma = new PrismaClient({
    adapter
});

// Export Prisma Client
export default prisma;