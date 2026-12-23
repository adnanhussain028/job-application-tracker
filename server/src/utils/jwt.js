import { env } from "../config/env.js";
import jwt from "jsonwebtoken";
import ms from "ms";

export const generateToken = (userId) => {
    return jwt.sign(
        { userId },
        env.JWT_SECRET,
        {
            algorithm: "HS256",
            expiresIn: env.JWT_EXPIRES_IN,
        }
    );
};

export const setAuthCookie = (res, userId) => {
    const token = generateToken(userId);

    res.cookie("token", token, {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: ms(env.JWT_EXPIRES_IN),
        path: "/",
    });
};