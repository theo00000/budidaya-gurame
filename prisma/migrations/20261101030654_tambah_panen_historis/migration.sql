-- CreateTable
CREATE TABLE "PanenHistoris" (
    "id" TEXT NOT NULL,
    "usahaId" TEXT NOT NULL,
    "kolamId" TEXT NOT NULL,
    "referensi" TEXT NOT NULL,
    "tanggal" DATE NOT NULL,
    "beratKg" DECIMAL(14,3) NOT NULL,
    "hargaPerKg" DECIMAL(18,2) NOT NULL,
    "total" DECIMAL(18,2) NOT NULL,
    "jumlahTebar" INTEGER,
    "ekorPanen" INTEGER,
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PanenHistoris_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PanenHistoris_usahaId_tanggal_idx" ON "PanenHistoris"("usahaId", "tanggal");

-- CreateIndex
CREATE INDEX "PanenHistoris_kolamId_idx" ON "PanenHistoris"("kolamId");

-- CreateIndex
CREATE UNIQUE INDEX "PanenHistoris_usahaId_referensi_key" ON "PanenHistoris"("usahaId", "referensi");

-- AddForeignKey
ALTER TABLE "PanenHistoris" ADD CONSTRAINT "PanenHistoris_usahaId_fkey" FOREIGN KEY ("usahaId") REFERENCES "Usaha"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PanenHistoris" ADD CONSTRAINT "PanenHistoris_kolamId_fkey" FOREIGN KEY ("kolamId") REFERENCES "Kolam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
