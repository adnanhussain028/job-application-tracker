import prisma from "../lib/prisma.js";

import {
    upcomingInterviews,
} from "../utils/interviewSchedule.js";

export const getDashboard = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const [
            statusCounts,
            recentApplications,
            upcoming,
        ] = await Promise.all([

            prisma.applications.groupBy({
                by: ["status"],

                where: {
                    userId,
                },

                _count: {
                    _all: true,
                },
            }),

            prisma.applications.findMany({
                where: {
                    userId,
                },

                orderBy: [
                    { createdAt: "desc" },
                    { id: "desc" },
                ],

                take: 5,

                select: {
                    id: true,
                    company: true,
                    position: true,
                    location: true,
                    status: true,
                    appliedDate: true,
                    createdAt: true,
                },
            }),

            upcomingInterviews(prisma, userId),
        ]);

        const counts = {
            Applied: 0,
            Interview: 0,
            Rejected: 0,
            Offer: 0,
        };

        for (const item of statusCounts) {
            counts[item.status] = item._count._all;
        }

        const totalApplications = Object.values(counts).reduce(
            (total, count) => total + count,
            0
        );

        return res.status(200).json({
            success: true,

            stats: {
                totalApplications,
                pendingResponses: counts.Applied,
                interviews: counts.Interview,
                offers: counts.Offer,
                rejected: counts.Rejected,
            },

            recentApplications,

            upcomingInterviews: upcoming,
        });

    } catch (error) {
        next(error);
    }
};