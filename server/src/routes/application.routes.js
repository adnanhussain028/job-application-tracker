import { Router } from "express";

import {
    createApplication,
    getApplications,
    getApplication,
    updateApplication,
    deleteApplication,
} from "../controllers/application.controller.js";

import {
    createApplicationSchema,
    updateApplicationSchema,
    applicationIdSchema,
    applicationQuerySchema,
} from "../validators/application.validator.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.js";

const router = Router();

// Authentication
router.use(authenticate);

// Create application
router.post(
    "/",
    validate(createApplicationSchema),
    createApplication
);

// Get all applications
router.get(
    "/",
    validate(applicationQuerySchema, "query"),
    getApplications
);

// Get individual application
router.get(
    "/:id",
    validate(applicationIdSchema, "params"),
    getApplication
);

// Update application
router.patch(
    "/:id",
    validate(applicationIdSchema, "params"),
    validate(updateApplicationSchema),
    updateApplication
);

// Delete application
router.delete(
    "/:id",
    validate(applicationIdSchema, "params"),
    deleteApplication
);

export default router;