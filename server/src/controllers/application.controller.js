import { saveApplication } from "../utils/applicationDuplicates.js";
import prisma from "../lib/prisma.js";
import { prepareApplicationData } from "../utils/application.utils.js";
import { Prisma } from "../generated/prisma/client.ts";

// CREATE APPLICATION
export const createApplication = async (req, res, next) => {
    try {
        const data = prepareApplicationData(req.body);

        const { application, conflict } = await saveApplication(
          prisma, req.user.id, null, data,
          req.get("X-Confirm-Similar") === "true"
        );
        if (conflict) return res.status(409).json(conflict);

        return res.status(201).json({
            success: true,
            message: "Application created successfully",
            application,
        });
    } catch (error) {
        next(error);
    }
};

// GET ALL APPLICATIONS
export const getApplications = async (req, res, next) => {
    try {
        const {
            search,
            status,
            sortBy,
            order,
            page,
            limit,
        } = req.validatedQuery;

        const skip = (page - 1) * limit;

        // Ownership verification
        const conditions = [
            Prisma.sql`"userId" = ${req.user.id}::uuid`,
        ];

        // Case-insensitive searching
        if (search) {
            const searchTerm = search.replace(/[\\%_]/g, "\\$&");

            const pattern = `%${searchTerm}%`;

            conditions.push(
                Prisma.sql`(
          "company" ILIKE ${pattern}
          OR "position" ILIKE ${pattern}
          OR "location" ILIKE ${pattern}
        )`
            );
        }

        // Status filtering
        if (status) {
            conditions.push(
                Prisma.sql`"status" = ${status}::"ApplicationStatus"`
            );
        }

        const whereClause = Prisma.join(conditions, " AND ");

        // Allowed sorting columns
        const sortColumns = {
            company: Prisma.sql`LOWER("company")`,
            position: Prisma.sql`LOWER("position")`,
            location: Prisma.sql`LOWER("location")`,
            status: Prisma.sql`"status"`,
            appliedDate: Prisma.sql`"appliedDate"`,
            createdAt: Prisma.sql`"createdAt"`,
            updatedAt: Prisma.sql`"updatedAt"`,
        };

        const sortColumn = sortColumns[sortBy];

        const sortDirection =
            order === "asc"
                ? Prisma.sql`ASC`
                : Prisma.sql`DESC`;

        // Fetch applications and total count
        const [applications, countResult] =
            await prisma.$transaction(
                [
                    prisma.$queryRaw`
            SELECT
              "id",
              "company",
              "position",
              "location",
              "status"::text AS "status",
              "appliedDate",
              "jobUrl",
              "userId",
              "createdAt",
              "updatedAt"
            FROM "Applications"
            WHERE ${whereClause}
            ORDER BY
              ${sortColumn} ${sortDirection} NULLS LAST,
              "id" ASC
            LIMIT ${limit}
            OFFSET ${skip}
          `,

                    prisma.$queryRaw`
            SELECT COUNT(*) AS total
            FROM "Applications"
            WHERE ${whereClause}
          `,
                ],
                {
                    isolationLevel: "RepeatableRead",
                }
            );

        const total = Number(countResult[0].total);

        const totalPages = Math.ceil(total / limit);

        return res.status(200).json({
            success: true,
            count: applications.length,

            pagination: {
                total,
                page,
                limit,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1 && totalPages > 0,
            },

            applications,
        });
    } catch (error) {
        next(error);
    }
};

// GET SINGLE APPLICATION
export const getApplication = async (req, res, next) => {
    try {
        const { id } = req.validatedParams;

        const application = await prisma.applications.findUniqueOrThrow({
            where: {
                id,
                userId: req.user.id,
            },
        });

        return res.status(200).json({
            success: true,
            application,
        });
    } catch (error) {
        next(error);
    }
};

// UPDATE APPLICATION
export const updateApplication = async (req, res, next) => {
    try {
        const { id } = req.validatedParams;

        const data = prepareApplicationData(req.body);

        const { application, conflict } = await saveApplication(
          prisma, req.user.id, id, data,
          req.get("X-Confirm-Similar") === "true"
        );
        if (conflict) return res.status(409).json(conflict);

        return res.status(200).json({
            success: true,
            message: "Application updated successfully",
            application,
        });
    } catch (error) {
        next(error);
    }
};

// DELETE APPLICATION
export const deleteApplication = async (req, res, next) => {
    try {
        const { id } = req.validatedParams;

        await prisma.applications.delete({
            where: {
                id,
                userId: req.user.id,
            },
        });

        return res.status(200).json({
            success: true,
            message: "Application deleted successfully",
        });
    } catch (error) {
        next(error);
    }
};