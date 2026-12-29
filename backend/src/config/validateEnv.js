// Validate mandatory runtime configuration before accepting requests.
export const validateEnvironment = () => {
    const missing = ["DATABASE_URL", "JWT_SECRET"].filter((key) => !process.env[key]?.trim());
    if (missing.length) {
        throw new Error(`Missing required environment variable(s): ${missing.join(", ")}`);
    }
    if (process.env.JWT_SECRET.length < 32) {
        throw new Error("JWT_SECRET must contain at least 32 characters. Generate a strong random secret.");
    }
    if (process.env.PORT && (!Number.isInteger(Number(process.env.PORT)) || Number(process.env.PORT) < 1 || Number(process.env.PORT) > 65535)) {
        throw new Error("PORT must be a valid TCP port.");
    }
};
