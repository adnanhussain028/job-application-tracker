import prisma from "../lib/prisma.js";

import {
    applicationSummary,
    saveInterview,
    duplicateSlot,
    upcomingInterviews,
} from "../utils/interviewSchedule.js";

const missing = (res) =>
    res.status(404).json({
        success: false,
        message: "Interview or application not found",
    });

export async function writeInterview(req, res, next) {
    const id = req.validatedParams?.id ?? null;

    try {
        const result = await saveInterview(
            prisma,
            req.user.id,
            id,
            req.body,
            req.get("X-Confirm-Overlap") === "true",
        );

        if (!result) {
            return missing(res);
        }

        if (result.conflict) {
            return res.status(409).json({
                success: false,
                ...result.conflict,
            });
        }

        return res.status(id ? 200 : 201).json({
            success: true,
            message: id
                ? "Interview updated"
                : "Interview created",
            interview: result.interview,
        });

    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                ...duplicateSlot(),
            });
        }

        if (
            error.code === "P2003" ||
            error.code === "P2025"
        ) {
            return missing(res);
        }

        next(error);
    }
}

export async function listInterviews(req, res) {
    const {
        page,
        limit,
        order,
        search,
        from,
        to,
        status,
        type,
        mode,
        applicationId,
    } = req.validatedQuery;

    const where = {
        application: {
            userId: req.user.id,
        },
        status,
        type,
        mode,
        applicationId,
    };

    if (from || to) {
        where.scheduledAt = {
            gte: from,
            lt: to,
        };
    }

    if (search) {
        const match = {
            contains: search.replace(/[\\%_]/g, "\\$&"),
            mode: "insensitive",
        };

        where.OR = [
            { title: match },
            { application: { company: match } },
            { application: { position: match } },
        ];
    }

    const [total, interviews] = await prisma.$transaction(
        [
            prisma.interview.count({ where }),

            prisma.interview.findMany({
                where,

                skip: (page - 1) * limit,
                take: limit,

                orderBy: [
                    { scheduledAt: order },
                    { id: order },
                ],

                include: {
                    application: applicationSummary,
                },
            }),
        ],

        { isolationLevel: "RepeatableRead" },
    );

    res.json({
        success: true,
        interviews,

        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    });
}

export async function getUpcoming(req, res) {
    res.json({
        success: true,
        interviews: await upcomingInterviews(
            prisma,
            req.user.id
        ),
    });
}

export async function getInterview(req, res) {
    const interview = await prisma.interview.findFirst({
        where: {
            id: req.validatedParams.id,

            application: {
                userId: req.user.id,
            },
        },

        include: {
            application: applicationSummary,
        },
    });

    if (!interview) {
        return missing(res);
    }

    res.json({
        success: true,
        interview,
    });
}

export async function deleteInterview(req, res) {
    const { count } = await prisma.interview.deleteMany({
        where: {
            id: req.validatedParams.id,

            application: {
                userId: req.user.id,
            },
        },
    });

    if (!count) {
        return missing(res);
    }

    res.json({
        success: true,
        message: "Interview deleted",
    });
}