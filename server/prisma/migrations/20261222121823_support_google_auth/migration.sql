/*
  Warnings:

  - A unique constraint covering the columns `[googleId]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "User" ADD COLUMN     "googleId" TEXT,
ALTER COLUMN "passwordHash" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "User_googleId_key" ON "User"("googleId");

-- Ensure every user has at least one authentication method
ALTER TABLE "User"
ADD CONSTRAINT "User_auth_method_check"
CHECK (
  "passwordHash" IS NOT NULL
  OR "googleId" IS NOT NULL
);
