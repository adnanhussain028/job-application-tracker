import { env } from "../config/env.js";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";

export const authenticate = async (req, res, next) => {
    const token = req.cookies?.token;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Authentication required",
        });
    }

    let decoded;

    try {
        decoded = jwt.verify(token, env.JWT_SECRET, {
            algorithms: ["HS256"],
        });
    } catch {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token",
        });
    }

    if (typeof decoded.userId !== "string" ||
        typeof decoded.exp !== "number") {
        return res.status(401).json({
            success: false,
            message: "Invalid token",
        });
    }

    try {
        const user = await prisma.user.findUnique({
            where: {
                id: decoded.userId,
            },
            select: {
                id: true,
                name: true,
                email: true,
                googleId: true,
                createdAt: true,
            },
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User no longer exists",
            });
        }

        req.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
            hasGoogleAccount: Boolean(user.googleId),
        };

        next();
    } catch (error) {
        console.error("Authentication error:", error.code ?? error.name);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};