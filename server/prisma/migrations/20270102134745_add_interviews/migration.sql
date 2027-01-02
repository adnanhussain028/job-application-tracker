-- CreateEnum
CREATE TYPE "InterviewType" AS ENUM ('Screening', 'OnlineAssessment', 'Technical', 'SystemDesign', 'Managerial', 'HR', 'Other');

-- CreateEnum
CREATE TYPE "InterviewMode" AS ENUM ('Online', 'InPerson', 'Phone');

-- CreateEnum
CREATE TYPE "InterviewStatus" AS ENUM ('Scheduled', 'Completed', 'Cancelled');

-- CreateTable
CREATE TABLE "Interview" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "type" "InterviewType" NOT NULL,
    "mode" "InterviewMode" NOT NULL,
    "scheduledAt" TIMESTAMPTZ(3) NOT NULL,
    "duration" INTEGER NOT NULL DEFAULT 60,
    "status" "InterviewStatus" NOT NULL DEFAULT 'Scheduled',
    "meetingLink" TEXT,
    "location" TEXT,
    "notes" TEXT,
    "feedback" TEXT,
    "applicationId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Interview_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Interview_applicationId_idx" ON "Interview"("applicationId");

-- CreateIndex
CREATE INDEX "Interview_scheduledAt_idx" ON "Interview"("scheduledAt");

-- CreateIndex
CREATE INDEX "Interview_status_idx" ON "Interview"("status");

-- AddForeignKey
ALTER TABLE "Interview" ADD CONSTRAINT "Interview_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Ensure interview duration is positive
ALTER TABLE "Interview"
ADD CONSTRAINT "Interview_duration_check"
CHECK ("duration" > 0);

-- Prevent duplicate scheduled interviews for the same application
CREATE UNIQUE INDEX "Interview_unique_scheduled_slot"
ON "Interview" ("applicationId", "scheduledAt")
WHERE "status" = 'Scheduled';
