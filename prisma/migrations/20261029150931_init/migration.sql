-- CreateTable
CREATE TABLE "Kas" (
    "id" TEXT NOT NULL,
    "usahaId" TEXT NOT NULL,
    "tanggal" DATE NOT NULL,
    "nominal" DECIMAL(18,2) NOT NULL,
    "kategori" TEXT NOT NULL,
    "keterangan" TEXT NOT NULL,
    "panenId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Kas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Anggaran" (
    "id" TEXT NOT NULL,
    "usahaId" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "nominal" DECIMAL(18,2) NOT NULL,

    CONSTRAINT "Anggaran_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PakanServer" (
    "id" TEXT NOT NULL,
    "usahaId" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "satuan" TEXT NOT NULL,
    "jumlah" DECIMAL(14,3) NOT NULL DEFAULT 0,

    CONSTRAINT "PakanServer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MutasiPakan" (
    "id" TEXT NOT NULL,
    "pakanId" TEXT NOT NULL,
    "siklusId" TEXT,
    "tanggal" DATE NOT NULL,
    "jumlah" DECIMAL(14,3) NOT NULL,
    "keterangan" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MutasiPakan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PanenServer" (
    "id" TEXT NOT NULL,
    "siklusId" TEXT NOT NULL,
    "tanggal" DATE NOT NULL,
    "beratKg" DECIMAL(14,3) NOT NULL,
    "hargaPerKg" DECIMAL(18,2) NOT NULL,
    "total" DECIMAL(18,2) NOT NULL,
    "ekor" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PanenServer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Operasi" (
    "id" TEXT NOT NULL,
    "usahaId" TEXT NOT NULL,
    "tipe" TEXT NOT NULL,
    "keterangan" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Operasi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ArsipLokal" (
    "id" TEXT NOT NULL,
    "usahaId" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ArsipLokal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Kas_panenId_key" ON "Kas"("panenId");

-- CreateIndex
CREATE INDEX "Kas_usahaId_tanggal_idx" ON "Kas"("usahaId", "tanggal");

-- CreateIndex
CREATE UNIQUE INDEX "Anggaran_usahaId_nama_key" ON "Anggaran"("usahaId", "nama");

-- CreateIndex
CREATE UNIQUE INDEX "PakanServer_usahaId_nama_key" ON "PakanServer"("usahaId", "nama");

-- CreateIndex
CREATE INDEX "MutasiPakan_pakanId_tanggal_idx" ON "MutasiPakan"("pakanId", "tanggal");

-- CreateIndex
CREATE INDEX "PanenServer_siklusId_tanggal_idx" ON "PanenServer"("siklusId", "tanggal");

-- CreateIndex
CREATE INDEX "Operasi_usahaId_createdAt_idx" ON "Operasi"("usahaId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ArsipLokal_usahaId_key" ON "ArsipLokal"("usahaId");

-- AddForeignKey
ALTER TABLE "Kas" ADD CONSTRAINT "Kas_usahaId_fkey" FOREIGN KEY ("usahaId") REFERENCES "Usaha"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Kas" ADD CONSTRAINT "Kas_panenId_fkey" FOREIGN KEY ("panenId") REFERENCES "PanenServer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Anggaran" ADD CONSTRAINT "Anggaran_usahaId_fkey" FOREIGN KEY ("usahaId") REFERENCES "Usaha"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PakanServer" ADD CONSTRAINT "PakanServer_usahaId_fkey" FOREIGN KEY ("usahaId") REFERENCES "Usaha"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MutasiPakan" ADD CONSTRAINT "MutasiPakan_pakanId_fkey" FOREIGN KEY ("pakanId") REFERENCES "PakanServer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MutasiPakan" ADD CONSTRAINT "MutasiPakan_siklusId_fkey" FOREIGN KEY ("siklusId") REFERENCES "SiklusBudidaya"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PanenServer" ADD CONSTRAINT "PanenServer_siklusId_fkey" FOREIGN KEY ("siklusId") REFERENCES "SiklusBudidaya"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Operasi" ADD CONSTRAINT "Operasi_usahaId_fkey" FOREIGN KEY ("usahaId") REFERENCES "Usaha"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ArsipLokal" ADD CONSTRAINT "ArsipLokal_usahaId_fkey" FOREIGN KEY ("usahaId") REFERENCES "Usaha"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
