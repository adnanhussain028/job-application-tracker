import { env } from "../config/env.js";
import jwt from "jsonwebtoken";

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