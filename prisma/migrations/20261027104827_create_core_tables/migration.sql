-- CreateEnum
CREATE TYPE "StatusSiklus" AS ENUM ('AKTIF', 'SELESAI');

-- CreateTable
CREATE TABLE "Pengguna" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "nama" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pengguna_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Usaha" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "pemilikId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Usaha_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Kolam" (
    "id" TEXT NOT NULL,
    "usahaId" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "panjangMeter" DECIMAL(10,2),
    "lebarMeter" DECIMAL(10,2),
    "kedalamanMeter" DECIMAL(10,2),
    "catatan" TEXT,
    "diarsipkanPada" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Kolam_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiklusBudidaya" (
    "id" TEXT NOT NULL,
    "kolamId" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "status" "StatusSiklus" NOT NULL DEFAULT 'AKTIF',
    "tanggalMulai" DATE,
    "tanggalSelesai" DATE,
    "jumlahAwal" INTEGER NOT NULL,
    "jumlahTerkini" INTEGER NOT NULL,
    "jumlahEstimasi" BOOLEAN NOT NULL DEFAULT false,
    "beratRataGram" DECIMAL(10,2),
    "targetPanenMulai" VARCHAR(7),
    "targetPanenSelesai" VARCHAR(7),
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiklusBudidaya_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Pengguna_email_key" ON "Pengguna"("email");

-- CreateIndex
CREATE INDEX "Usaha_pemilikId_idx" ON "Usaha"("pemilikId");

-- CreateIndex
CREATE INDEX "Kolam_usahaId_diarsipkanPada_idx" ON "Kolam"("usahaId", "diarsipkanPada");

-- CreateIndex
CREATE UNIQUE INDEX "Kolam_usahaId_nama_key" ON "Kolam"("usahaId", "nama");

-- CreateIndex
CREATE INDEX "SiklusBudidaya_kolamId_status_idx" ON "SiklusBudidaya"("kolamId", "status");

-- AddForeignKey
ALTER TABLE "Usaha" ADD CONSTRAINT "Usaha_pemilikId_fkey" FOREIGN KEY ("pemilikId") REFERENCES "Pengguna"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Kolam" ADD CONSTRAINT "Kolam_usahaId_fkey" FOREIGN KEY ("usahaId") REFERENCES "Usaha"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiklusBudidaya" ADD CONSTRAINT "SiklusBudidaya_kolamId_fkey" FOREIGN KEY ("kolamId") REFERENCES "Kolam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE UNIQUE INDEX "satu_siklus_aktif_per_kolam"
ON "SiklusBudidaya" ("kolamId")
WHERE "status" = 'AKTIF';

ALTER TABLE "SiklusBudidaya"
ADD CONSTRAINT "jumlah_ikan_nonnegatif"
CHECK (
  "jumlahAwal" >= 0
  AND "jumlahTerkini" >= 0
);

ALTER TABLE "SiklusBudidaya"
ADD CONSTRAINT "bobot_sampling_positif"
CHECK (
  "beratRataGram" IS NULL
  OR "beratRataGram" > 0
);