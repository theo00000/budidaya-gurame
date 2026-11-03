/*
  Warnings:

  - A unique constraint covering the columns `[panenHistorisId]` on the table `Kas` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Kas" ADD COLUMN     "panenHistorisId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Kas_panenHistorisId_key" ON "Kas"("panenHistorisId");

-- AddForeignKey
ALTER TABLE "Kas" ADD CONSTRAINT "Kas_panenHistorisId_fkey" FOREIGN KEY ("panenHistorisId") REFERENCES "PanenHistoris"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
