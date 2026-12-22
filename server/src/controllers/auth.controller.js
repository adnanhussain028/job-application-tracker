import { env } from "../config/env.js";
import argon2 from "argon2";
import prisma from "../lib/prisma.js";
import { generateToken } from "../utils/jwt.js";
import ms from "ms";

export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const passwordHash = await argon2.hash(password);

        const user = await prisma.user.create({
            data: {
                name,
                email,
                passwordHash,
            },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
            },
        });
        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user,
        });
    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "Email is already registered",
            });
        }

        console.error("Registration error:", error.code ?? error.name);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        //Find the user
        const user = await prisma.user.findUnique({
            where: { email },
        });

        //verify credentials
        if (!user || !(await argon2.verify(user.passwordHash, password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        //Generate JWT
        const token = generateToken(user.id);

        //Store JWT in an HTTP-only cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: ms(env.JWT_EXPIRES_IN),
        });

        //send response
        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
            },
        });
    } catch (error) {
        console.error("Login error:", error.code ?? error.name);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export const getCurrentUser = (req, res) => {
    return res.status(200).json({
        success: true,
        user: req.user,
    });
};

export const logout = (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
    });

    return res.status(200).json({
        success: true,
        message: "Logged out successfully",
    });
};