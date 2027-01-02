import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.js";

import {
    createInterviewSchema,
    updateInterviewSchema,
    interviewQuerySchema,
    interviewIdSchema,
} from "../validators/interview.validator.js";

import {
    writeInterview,
    listInterviews,
    getInterview,
    getUpcoming,
    deleteInterview,
} from "../controllers/interview.controller.js";

const router = Router();

const checkId = validate(interviewIdSchema, "params");

router.use(authenticate);

router.post(
    "/",
    validate(createInterviewSchema),
    writeInterview
);

router.get(
    "/",
    validate(interviewQuerySchema, "query"),
    listInterviews
);

router.get(
    "/upcoming",
    getUpcoming
);

router.get(
    "/:id",
    checkId,
    getInterview
);

router.patch(
    "/:id",
    checkId,
    validate(updateInterviewSchema),
    writeInterview
);

router.delete(
    "/:id",
    checkId,
    deleteInterview
);

export default router;