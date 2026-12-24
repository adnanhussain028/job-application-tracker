export const errorHandler = (error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    if (error.code === "P2025") {
        return res.status(404).json({
            success: false,
            message: "Record not found",
        });
    }

    if (error.code === "P2002") {
        return res.status(409).json({
            success: false,
            message: "A record with these details already exists",
        });
    }

    if (error.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON body",
        });
    }

    if (error.type === "entity.too.large") {
        return res.status(413).json({
            success: false,
            message: "Request body too large",
        });
    }

    console.error("Server error:", {
        method: req.method,
        path: req.path,
        error: error.code ?? error.name,
    });

    return res.status(500).json({
        success: false,
        message: "Internal server error",
    });
};