import { z } from "zod";

const status = z.enum(["Scheduled", "Completed", "Cancelled"]);

const type = z.enum([
    "Screening",
    "OnlineAssessment",
    "Technical",
    "SystemDesign",
    "Managerial",
    "HR",
    "Other",
]);

const mode = z.enum(["Online", "InPerson", "Phone"]);

const timestamp = z.iso
    .datetime({ offset: true })
    .refine(
        (s) =>
            Number.isFinite(Date.parse(s)) &&
            !/\.\d{4}/.test(s) &&
            !s.startsWith("0000"),
        "Use an ISO timestamp with a timezone and at most 3 fractional digits",
    )
    .transform((s) => new Date(s));

const optionalText = (max) =>
    z
        .string()
        .trim()
        .max(max)
        .nullable()
        .transform((v) => v || null)
        .optional();

const fields = {
    title: z.string().trim().min(1).max(150),
    type,
    mode,
    status,
    scheduledAt: timestamp,
    duration: z.number().int().min(1).max(1440),

    meetingLink: optionalText(2048).refine(
        (v) => !v || (/^https?:\/\//i.test(v) && URL.canParse(v)),
        "Provide a valid HTTP or HTTPS link",
    ),

    location: optionalText(300),
    notes: optionalText(5000),
    feedback: optionalText(5000),
};

export const createInterviewSchema = z.strictObject({
    ...fields,
    applicationId: z.uuid(),
    status: status.default("Scheduled"),
    duration: fields.duration.default(60),
});

export const updateInterviewSchema = z
    .strictObject(fields)
    .partial()
    .refine(
        (data) => Object.keys(data).length > 0,
        "Provide at least one field to update",
    );

export const interviewIdSchema = z.strictObject({
    id: z.uuid(),
});

const positiveInt = (max) =>
    z
        .string()
        .regex(/^[1-9]\d*$/)
        .transform(Number)
        .pipe(z.number().int().max(max));

export const interviewQuerySchema = z
    .strictObject({
        page: positiveInt(100000).default(1),
        limit: positiveInt(100).default(10),
        search: z.string().trim().max(150).optional(),
        applicationId: z.uuid().optional(),
        type: type.optional(),
        mode: mode.optional(),
        status: status.optional(),
        from: timestamp.optional(),
        to: timestamp.optional(),
        order: z.enum(["asc", "desc"]).default("asc"),
    })
    .refine(
        (q) => !q.from || !q.to || q.from < q.to,
        "from must be earlier than to",
    );