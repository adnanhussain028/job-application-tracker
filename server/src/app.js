import express from "express";
import prisma from "./lib/prisma.js";
import authRoutes from "./routes/auth.routes.js";
import cookieParser from "cookie-parser";
import applicationRoutes from "./routes/application.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import analyticsRoutes from "./routes/analytics.routes.js";
import interviewRoutes from "./routes/interview.routes.js";

const app = express();

app.use(express.json());

app.use(cookieParser());

app.use("/api/auth", authRoutes);

app.get("/api/health", async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;

        res.status(200).json({
            success: true,
            server: "Running",
            database: "Connected",
        });
    } catch (error) {
        console.error("Database connection failed:", error);

        res.status(503).json({
            success: false,
            server: "Running",
            database: "Disconnected",
        });
    }
});

app.use("/api/applications", applicationRoutes);

app.use("/api/dashboard", dashboardRoutes);

app.use("/api/analytics", analyticsRoutes);

app.use("/api/interviews", interviewRoutes);

app.use(errorHandler);



export default app;