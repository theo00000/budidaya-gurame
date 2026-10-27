/*
  Warnings:

  - A unique constraint covering the columns `[githubId]` on the table `Pengguna` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Pengguna" ADD COLUMN     "githubId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Pengguna_githubId_key" ON "Pengguna"("githubId");
