import prisma from "../lib/prisma.js";
import { prepareApplicationData } from "../utils/application.utils.js";

// CREATE APPLICATION
export const createApplication = async (req, res, next) => {
    try {
        const data = prepareApplicationData(req.body);

        const application = await prisma.applications.create({
            data: {
                ...data,
                userId: req.user.id,
            },
        });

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

        const where = {
            userId: req.user.id,
        };

        // Searching
        if (search) {
            const searchTerm = search.replace(/[\\%_]/g, "\\$&");

            where.OR = [
                {
                    company: {
                        contains: searchTerm,
                        mode: "insensitive",
                    },
                },
                {
                    position: {
                        contains: searchTerm,
                        mode: "insensitive",
                    },
                },
                {
                    location: {
                        contains: searchTerm,
                        mode: "insensitive",
                    },
                },
            ];
        }

        // Status filtering
        if (status) {
            where.status = status;
        }

        // Sorting and pagination
        const [applications, total] = await prisma.$transaction(
            [
                prisma.applications.findMany({
                    where,
                    orderBy: [
                        { [sortBy]: order },
                        { id: "asc" },
                    ],
                    skip,
                    take: limit,
                }),

                prisma.applications.count({
                    where,
                }),
            ],
            {
                isolationLevel: "RepeatableRead",
            }
        );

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

        const application = await prisma.applications.update({
            where: {
                id,
                userId: req.user.id,
            },
            data,
        });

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