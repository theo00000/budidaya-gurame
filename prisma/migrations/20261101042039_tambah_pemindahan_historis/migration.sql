-- CreateTable
CREATE TABLE "PemindahanHistoris" (
    "id" TEXT NOT NULL,
    "usahaId" TEXT NOT NULL,
    "kolamAsalId" TEXT NOT NULL,
    "kolamTujuanId" TEXT NOT NULL,
    "tanggal" DATE,
    "jumlahEkor" INTEGER NOT NULL,
    "jumlahEstimasi" BOOLEAN NOT NULL DEFAULT false,
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PemindahanHistoris_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PemindahanHistoris_usahaId_tanggal_idx" ON "PemindahanHistoris"("usahaId", "tanggal");

-- CreateIndex
CREATE INDEX "PemindahanHistoris_kolamAsalId_idx" ON "PemindahanHistoris"("kolamAsalId");

-- CreateIndex
CREATE INDEX "PemindahanHistoris_kolamTujuanId_idx" ON "PemindahanHistoris"("kolamTujuanId");

-- AddForeignKey
ALTER TABLE "PemindahanHistoris" ADD CONSTRAINT "PemindahanHistoris_usahaId_fkey" FOREIGN KEY ("usahaId") REFERENCES "Usaha"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PemindahanHistoris" ADD CONSTRAINT "PemindahanHistoris_kolamAsalId_fkey" FOREIGN KEY ("kolamAsalId") REFERENCES "Kolam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PemindahanHistoris" ADD CONSTRAINT "PemindahanHistoris_kolamTujuanId_fkey" FOREIGN KEY ("kolamTujuanId") REFERENCES "Kolam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
