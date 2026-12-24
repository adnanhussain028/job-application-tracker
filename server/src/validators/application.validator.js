import { z } from "zod";

export const createApplicationSchema = z.strictObject({
    company: z
        .string()
        .trim()
        .min(1, "Company name is required")
        .max(100, "Company name cannot exceed 100 characters"),

    position: z
        .string()
        .trim()
        .min(1, "Position is required")
        .max(100, "Position cannot exceed 100 characters"),

    location: z
        .string()
        .trim()
        .max(100, "Location cannot exceed 100 characters")
        .optional(),

    status: z
        .enum(["Applied", "Interview", "Rejected", "Offer"])
        .default("Applied"),

    appliedDate: z
        .iso.date()
        .or(z.literal(""))
        .optional(),

    jobUrl: z
        .url({ protocol: /^https?$/ })
        .or(z.literal(""))
        .optional(),
});

export const applicationQuerySchema = z.strictObject({
    search: z.string().trim().max(100).optional(),

    status: z
        .enum(["Applied", "Interview", "Rejected", "Offer"])
        .optional(),

    sortBy: z
        .enum([
            "company",
            "position",
            "location",
            "status",
            "appliedDate",
            "createdAt",
            "updatedAt",
        ])
        .default("createdAt"),

    order: z.enum(["asc", "desc"]).default("desc"),

    page: z.coerce
        .number()
        .int()
        .min(1)
        .max(1000000)
        .default(1),

    limit: z.coerce
        .number()
        .int()
        .min(1)
        .max(100)
        .default(10),
});

export const applicationIdSchema = z.strictObject({
    id: z.uuid("Invalid application ID"),
});

export const updateApplicationSchema = createApplicationSchema
    .omit({ status: true })
    .extend({
        status: z.enum([
            "Applied",
            "Interview",
            "Rejected",
            "Offer",
        ]),
    })
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field is required for updating",
    });