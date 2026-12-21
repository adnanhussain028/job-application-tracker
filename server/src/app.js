import express from "express";
import prisma from "./lib/prisma.js";

const app = express();

app.use(express.json());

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

export default app;