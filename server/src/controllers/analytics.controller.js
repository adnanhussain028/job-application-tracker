import prisma from "../lib/prisma.js";

export const getAnalytics = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const [statusCounts, monthlyApplications] = await Promise.all([
            prisma.applications.groupBy({
                by: ["status"],
                where: {
                    userId,
                },
                _count: {
                    _all: true,
                },
            }),

            prisma.$queryRaw`
                SELECT
                    TO_CHAR("appliedDate", 'YYYY-MM') AS month,
                    COUNT(*)::int AS count
                FROM "Applications"
                WHERE "userId" = ${userId}::uuid
                AND "appliedDate" IS NOT NULL
                GROUP BY TO_CHAR("appliedDate", 'YYYY-MM')
                ORDER BY month ASC
            `,
        ]);

        const statusDistribution = {
            Applied: 0,
            Interview: 0,
            Rejected: 0,
            Offer: 0,
        };

        for (const item of statusCounts) {
            statusDistribution[item.status] = item._count._all;
        }

        const totalApplications = Object.values(
            statusDistribution
        ).reduce((total, count) => total + count, 0);

        const calculatePercentage = (count) => {
            if (totalApplications === 0) return 0;

            return Number(
                ((count / totalApplications) * 100).toFixed(2)
            );
        };

        return res.status(200).json({
            success: true,
            totalApplications,
            statusDistribution,
            monthlyApplications,
            metrics: {
                interviewPercentage: calculatePercentage(
                    statusDistribution.Interview
                ),
                offerPercentage: calculatePercentage(
                    statusDistribution.Offer
                ),
                rejectionPercentage: calculatePercentage(
                    statusDistribution.Rejected
                ),
                pendingPercentage: calculatePercentage(
                    statusDistribution.Applied
                ),
            },
        });
    } catch (error) {
        next(error);
    }
};