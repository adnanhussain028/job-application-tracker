import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),

    NODE_ENV: z
        .enum(["development", "production", "test"])
        .default("development"),

    DATABASE_URL: z.url({
        protocol: /^postgres(ql)?$/,
    }),

    JWT_SECRET: z
        .string()
        .min(64, "JWT secret must contain at least 64 characters"),

    JWT_EXPIRES_IN: z
        .string()
        .regex(/^[1-9]\d*[smhd]$/, "Invalid JWT expiration")
        .default("1h"),

    GOOGLE_CLIENT_ID: z
        .string()
        .trim()
        .endsWith(
            ".apps.googleusercontent.com",
            "Invalid Google Client ID"
        ),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
    console.error("Invalid environment variables:");

    for (const issue of result.error.issues) {
        console.error(`${issue.path.join(".")}: ${issue.message}`);
    }

    process.exit(1);
}

export const env = result.data;