import { env } from "../config/env.js";
import argon2 from "argon2";
import prisma from "../lib/prisma.js";
import { setAuthCookie } from "../utils/jwt.js";
import { verifyGoogleToken } from "../utils/googleAuth.js";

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
        if (!user || !user.passwordHash || !(await argon2.verify(user.passwordHash, password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        //Generate JWT and Store JWT in an HTTP-only cookie
        setAuthCookie(res, user.id);

        //send response
        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                hasGoogleAccount: Boolean(user.googleId),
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

export const googleAuth = async (req, res) => {
    const { credential } = req.body;

    let googleUser;

    // Verify Google ID token
    try {
        googleUser = await verifyGoogleToken(credential);
    } catch {
        return res.status(401).json({
            success: false,
            message: "Google authentication failed",
        });
    }

    try {
        const { googleId, name, email } = googleUser;

        // Check if Google user already exists
        let user = await prisma.user.findUnique({
            where: { googleId },
        });

        if (!user) {
            // Check if email is already registered
            const existingUser = await prisma.user.findUnique({
                where: { email },
            });

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message:
                        "Please sign in with your existing account and link Google.",
                });
            }

            // Create a new Google user
            user = await prisma.user.create({
                data: {
                    name,
                    email,
                    googleId,
                    hasGoogleAccount: Boolean(user.googleId),
                },
            });
        }

        // Generate JWT and set cookie
        setAuthCookie(res, user.id);

        return res.status(200).json({
            success: true,
            message: "Google authentication successful",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
            },
        });
    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "Account already exists. Please try signing in again.",
            });
        }

        console.error("Google authentication error:", error.code ?? error.name);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export const linkGoogle = async (req, res) => {
    const { credential, password } = req.body;

    try {
        // Find the currently authenticated user
        const user = await prisma.user.findUnique({
            where: {
                id: req.user.id,
            },
        });

        if(!user || !user.passwordHash) {
            return res.status(403).json({
                success: false,
                message: "Password authentication is required",
            });
        }

        // verify the current password
        const isPasswordValid = await argon2.verify(
            user.passwordHash,
            password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Incorrect password",
            });
        }

        // Prevent replacing an existing Google account
        if(user.googleId) {
            return res.status(409).json({
                success:false,
                message: "A Google account is already linked",
            });
        }

        // Verify Google identity
        let googleUser;

        try {
            googleUser = await verifyGoogleToken(credential);
        } catch {
            return res.status(401).json({
                success: false,
                message: "Google authentication failed",
            });
        }

        // Ensure both accounts have the same email
        if (user.email !== googleUser.email) {
            return res.status(400).json({
                success: false,
                message: "Google email must match your registered email",
            });
        }

        // Link Google account
        const result = await prisma.user.updateMany({
            where: {
                id: user.id,
                googleId: null,
                email: googleUser.email,
                passwordHash: user.passwordHash,
            },
            data: {
                googleId: googleUser.googleId,
            },
        });

        if(result.count === 0){
            return res.status(409).json({
                success: false,
                message: "Account details changed. Please try again.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Google account linked successfully",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                hasGoogleAccount: true,
            }
        });
    } catch (error) {
        if(error.code === "P2002"){
            return res.status(409).json({
                success: false,
                message: "This Google account is already linked",
            });
        }

        console.error("Google linking error:", error.code ?? error.name);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};