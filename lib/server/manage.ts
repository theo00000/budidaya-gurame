import "server-only";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import {
    InputError,
    text,
    numberText,
    integer,
    date,
    month,
} from "./validation";

const D = (v: string | number) => new Prisma.Decimal(v);
type Tx = Prisma.TransactionClient;
async function cycle(tx: Tx, id: unknown, usahaId: string) {
    const s = await tx.siklusBudidaya.findFirst({
        where: {
            id: text(id, "Siklus"),
            status: "AKTIF",
            kolam: { usahaId, diarsipkanPada: null },
        },
    });
    if (!s) throw new InputError("Siklus aktif tidak ditemukan.");
    return s;
}
async function balance(tx: Tx, usahaId: string) {
    return (
        (await tx.kas.aggregate({ where: { usahaId }, _sum: { nominal: true } }))
            ._sum.nominal ?? D(0)
    );
}
async function cash(
    tx: Tx,
    usahaId: string,
    tanggal: Date,
    nominal: Prisma.Decimal,
    kategori: string,
    keterangan: string,
    panenId?: string,
) {
    if ((await balance(tx, usahaId)).plus(nominal).isNegative())
        throw new InputError("Saldo kas tidak mencukupi.");
    return tx.kas.create({
        data: { usahaId, tanggal, nominal, kategori, keterangan, panenId },
    });
}

export async function mutate(userId: string, input: Record<string, unknown>) {
    const usahaId = text(input.usahaId, "Usaha");
    const requestId = text(input.requestId, "ID permintaan", 80);
    const tipe = text(input.tipe, "Jenis aksi", 40);
    return prisma.$transaction(
        async (tx) => {
            // One lock per business serializes fish, cash, feed and import writes.
            const owner = await tx.$queryRaw<
                { id: string }[]
            >`SELECT id FROM "Usaha" WHERE id=${usahaId} AND "pemilikId"=${userId} FOR UPDATE`;
            if (!owner.length) throw new InputError("Usaha tidak ditemukan.");
            const previous = await tx.operasi.findUnique({
                where: { id: requestId },
            });
            if (previous) {
                if (previous.usahaId !== usahaId || previous.tipe !== tipe)
                    throw new InputError("ID permintaan tidak valid.");
                return { message: "Permintaan ini sudah tersimpan." };
            }
            let note = tipe;

            if (tipe === "panenHistoris") {
                const kolamId = text(input.kolamId, "Kolam");
                const referensi = text(input.referensi, "Referensi", 100);
                const tanggal = date(input.tanggal);

                // Pastikan kolam milik usaha yang sedang dikelola.
                const kolam = await tx.kolam.findFirst({
                    where: {
                        id: kolamId,
                        usahaId,
                    },
                });

                if (!kolam) {
                    throw new InputError("Kolam tidak ditemukan.");
                }

                const sudahAda = await tx.panenHistoris.findUnique({
                    where: {
                        usahaId_referensi: {
                            usahaId,
                            referensi,
                        },
                    },
                });

                if (sudahAda) {
                    throw new InputError(
                        "Referensi panen sudah digunakan. Periksa catatan sebelumnya.",
                    );
                }

                const beratKg = D(numberText(input.beratKg, "Berat panen", 3));
                const hargaPerKg = D(numberText(input.hargaPerKg, "Harga per kg", 2));
                const total = beratKg.mul(hargaPerKg).toDecimalPlaces(2);

                if (total.lte(0) || total.gt("9999999999999999.99")) {
                    throw new InputError("Total panen tidak valid.");
                }

                const jumlahTebar =
                    input.jumlahTebar == null || input.jumlahTebar === ""
                        ? null
                        : integer(input.jumlahTebar, "Jumlah tebar");

                const ekorPanen =
                    input.ekorPanen == null || input.ekorPanen === ""
                        ? null
                        : integer(input.ekorPanen, "Ekor dipanen");

                const catatan =
                    typeof input.catatan === "string" && input.catatan.trim()
                        ? text(input.catatan, "Catatan", 500)
                        : null;

                await tx.panenHistoris.create({
                    data: {
                        usahaId,
                        kolamId,
                        referensi,
                        tanggal,
                        beratKg,
                        hargaPerKg,
                        total,
                        jumlahTebar,
                        ekorPanen,
                        catatan,
                    },
                });

                note = `Panen historis ${kolam.nama}: ${referensi}`;
            } else if (tipe === "hubungkanKasHistoris") {
                const panenId = text(input.panenHistorisId, "Panen historis");
                const kasId = text(input.kasId, "Transaksi kas");

                // Panen dan transaksi harus sama-sama milik usaha yang dipilih.
                const panenHistoris = await tx.panenHistoris.findFirst({
                    where: {
                        id: panenId,
                        usahaId,
                    },
                });

                if (!panenHistoris) {
                    throw new InputError("Panen historis tidak ditemukan.");
                }

                const transaksiKas = await tx.kas.findFirst({
                    where: {
                        id: kasId,
                        usahaId,
                    },
                });

                if (!transaksiKas) {
                    throw new InputError("Transaksi kas tidak ditemukan.");
                }

                if (transaksiKas.nominal.lte(0)) {
                    throw new InputError("Pilih transaksi kas masuk.");
                }

                // Jangan gunakan transaksi yang sudah terhubung ke panen lain.
                if (transaksiKas.panenId || transaksiKas.panenHistorisId) {
                    throw new InputError(
                        "Transaksi ini sudah terhubung ke catatan panen.",
                    );
                }

                const kasPanen = await tx.kas.findUnique({
                    where: {
                        panenHistorisId: panenHistoris.id,
                    },
                });

                if (kasPanen) {
                    throw new InputError(
                        "Panen historis ini sudah terhubung ke transaksi kas.",
                    );
                }

                if (!transaksiKas.nominal.equals(panenHistoris.total)) {
                    throw new InputError(
                        "Nominal transaksi harus sama dengan total panen historis.",
                    );
                }

                await tx.kas.update({
                    where: { id: transaksiKas.id },
                    data: { panenHistorisId: panenHistoris.id },
                });

                note = `Transaksi kas dihubungkan ke panen historis ${panenHistoris.referensi}`;
            } else if (tipe === "akhiriSiklusKosong") {
                const siklusId = text(input.siklusId, "Siklus");
                const alasan = text(input.alasan, "Alasan", 200);

                // cycle() memastikan siklus aktif dan kolamnya milik usaha ini.
                const siklus = await cycle(tx, siklusId, usahaId);

                await tx.siklusBudidaya.update({
                    where: { id: siklus.id },
                    data: {
                        status: "SELESAI",
                        jumlahTerkini: 0,
                    },
                });

                note = `Siklus ${siklus.nama} diakhiri sebagai kolam kosong. Alasan: ${alasan}. Jumlah sebelumnya: ${siklus.jumlahTerkini} ekor.`;
            } else if (tipe === "koreksiPanenHistoris") {
                const panenId = text(input.panenHistorisId, "Panen historis");
                const alasan = text(input.alasan, "Alasan koreksi", 200);

                const panen = await tx.panenHistoris.findFirst({
                    where: {
                        id: panenId,
                        usahaId,
                    },
                });

                if (!panen) {
                    throw new InputError("Panen historis tidak ditemukan.");
                }

                const jumlahTebar =
                    input.jumlahTebar == null || input.jumlahTebar === ""
                        ? null
                        : integer(input.jumlahTebar, "Jumlah tebar");

                const ekorPanen =
                    input.ekorPanen == null || input.ekorPanen === ""
                        ? null
                        : integer(input.ekorPanen, "Ekor panen");

                await tx.panenHistoris.update({
                    where: { id: panen.id },
                    data: {
                        jumlahTebar,
                        ekorPanen,
                    },
                });

                const tampil = (nilai: number | null) =>
                    nilai === null ? "belum diketahui" : `${nilai} ekor`;

                note =
                    `Koreksi panen ${panen.referensi}. ` +
                    `Tebar: ${tampil(panen.jumlahTebar)} → ${tampil(jumlahTebar)}. ` +
                    `Panen: ${tampil(panen.ekorPanen)} → ${tampil(ekorPanen)}. ` +
                    `Alasan: ${alasan}`;
            } else if (tipe === "catatPemindahanSebelumnya") {
                const kolamAsalId = text(input.kolamAsalId, "Kolam asal");
                const kolamTujuanId = text(input.kolamTujuanId, "Kolam tujuan");

                if (kolamAsalId === kolamTujuanId) {
                    throw new InputError("Kolam asal dan tujuan harus berbeda.");
                }

                // Pastikan kedua kolam berada dalam usaha yang dipilih.
                const [asal, tujuan] = await Promise.all([
                    tx.kolam.findFirst({
                        where: { id: kolamAsalId, usahaId },
                    }),
                    tx.kolam.findFirst({
                        where: { id: kolamTujuanId, usahaId },
                    }),
                ]);

                if (!asal || !tujuan) {
                    throw new InputError("Kolam asal atau tujuan tidak ditemukan.");
                }

                const jumlahEkor = integer(input.jumlahEkor, "Jumlah ikan");

                const tanggal =
                    input.tanggal == null || input.tanggal === ""
                        ? null
                        : date(input.tanggal);

                const catatan =
                    typeof input.catatan === "string" && input.catatan.trim()
                        ? text(input.catatan, "Catatan", 200)
                        : null;

                await tx.pemindahanHistoris.create({
                    data: {
                        usahaId,
                        kolamAsalId,
                        kolamTujuanId,
                        jumlahEkor,
                        jumlahEstimasi: input.jumlahEstimasi === true,
                        tanggal,
                        catatan,
                    },
                });

                note =
                    `Pemindahan sebelumnya: ${jumlahEkor} ekor ` +
                    `dari ${asal.nama} ke ${tujuan.nama}. ` +
                    `Jumlah ikan aktif tidak berubah.`;
            } else if (tipe === "kolam") {
                const nama = text(input.nama, "Nama kolam", 100);
                await tx.kolam.create({ data: { usahaId, nama } });
                note = `Kolam ${nama} ditambahkan`;
            } else if (tipe === "arsip") {
                const id = text(input.kolamId, "Kolam");
                const k = await tx.kolam.findFirst({
                    where: { id, usahaId, diarsipkanPada: null },
                    include: { siklus: { where: { status: "AKTIF" } } },
                });
                if (!k || k.siklus.length)
                    throw new InputError(
                        "Kolam tidak ditemukan atau masih memiliki siklus aktif.",
                    );
                await tx.kolam.update({
                    where: { id },
                    data: { diarsipkanPada: new Date() },
                });
                note = `${k.nama} diarsipkan`;
            } else if (tipe === "siklus") {
                const kolamId = text(input.kolamId, "Kolam");
                const k = await tx.kolam.findFirst({
                    where: { id: kolamId, usahaId, diarsipkanPada: null },
                    include: { siklus: { where: { status: "AKTIF" } } },
                });
                if (!k || k.siklus.length)
                    throw new InputError(
                        "Kolam tidak tersedia atau sudah memiliki siklus aktif.",
                    );
                const jumlah = integer(input.jumlah, "Jumlah ikan");
                const mulai = month(input.targetMulai),
                    selesai = month(input.targetSelesai);
                if (selesai && (!mulai || selesai < mulai))
                    throw new InputError("Rentang target panen tidak valid.");
                await tx.siklusBudidaya.create({
                    data: {
                        kolamId,
                        nama: text(input.nama, "Nama siklus", 100),
                        jumlahAwal: jumlah,
                        jumlahTerkini: jumlah,
                        jumlahEstimasi: input.estimasi === true,
                        tanggalMulai: input.tanggal ? date(input.tanggal) : null,
                        targetPanenMulai: mulai,
                        targetPanenSelesai: selesai,
                        catatan:
                            typeof input.catatan === "string"
                                ? input.catatan.slice(0, 2000)
                                : null,
                    },
                });
                note = `Siklus ${k.nama} dimulai: ${jumlah} ekor`;
            } else if (tipe === "sampling") {
                const s = await cycle(tx, input.siklusId, usahaId);
                const berat = numberText(input.berat, "Berat rata-rata");
                if (D(berat).gt("99999999.99"))
                    throw new InputError("Berat terlalu besar.");
                await tx.siklusBudidaya.update({
                    where: { id: s.id },
                    data: { beratRataGram: berat },
                });
                note = `Sampling: ${berat} g/ekor (${s.nama})`;
            } else if (tipe === "panen" || tipe === "mortalitas") {
                const s = await cycle(tx, input.siklusId, usahaId);
                const ekor = integer(input.ekor, "Jumlah ikan");
                if (ekor > s.jumlahTerkini)
                    throw new InputError("Jumlah ikan melebihi ikan yang tercatat.");
                const tanggal = date(input.tanggal);
                if (s.tanggalMulai && tanggal < s.tanggalMulai)
                    throw new InputError("Tanggal mendahului awal siklus.");
                const sisa = s.jumlahTerkini - ekor;
                if (tipe === "panen") {
                    const beratKg = D(numberText(input.beratKg, "Berat panen", 3));
                    const hargaPerKg = D(numberText(input.hargaPerKg, "Harga per kg"));
                    const total = beratKg.mul(hargaPerKg).toDecimalPlaces(2);
                    if (total.gt("9999999999999999.99") || total.lte(0))
                        throw new InputError("Total panen tidak valid.");
                    const p = await tx.panenServer.create({
                        data: { siklusId: s.id, tanggal, ekor, beratKg, hargaPerKg, total },
                    });
                    await cash(
                        tx,
                        usahaId,
                        tanggal,
                        total,
                        "penjualan",
                        `Panen ${s.nama}`,
                        p.id,
                    );
                    note = `Panen ${ekor} ekor / ${beratKg} kg: Rp${total}`;
                } else
                    note = `Mortalitas ${ekor} ekor (${s.nama}): ${text(input.catatan, "Catatan", 500)}`;
                await tx.siklusBudidaya.update({
                    where: { id: s.id },
                    data: {
                        jumlahTerkini: sisa,
                        status: sisa === 0 ? "SELESAI" : "AKTIF",
                        tanggalSelesai: sisa === 0 ? tanggal : null,
                    },
                });
            } else if (tipe === "kas") {
                if (!["masuk", "keluar"].includes(String(input.jenis)))
                    throw new InputError("Jenis kas tidak valid.");
                const nominal = D(numberText(input.nominal, "Nominal"));
                const kategori = text(input.kategori, "Kategori", 50);
                if (!["modal", "operasional", "bibit", "lainnya"].includes(kategori))
                    throw new InputError(
                        "Gunakan form panen/pakan untuk transaksi tersebut.",
                    );
                const ket = text(input.catatan, "Keterangan", 500);
                await cash(
                    tx,
                    usahaId,
                    date(input.tanggal),
                    input.jenis === "keluar" ? nominal.negated() : nominal,
                    kategori,
                    ket,
                );
                note = `Kas ${input.jenis}: ${ket}`;
            } else if (tipe === "anggaran") {
                const nama = text(input.nama, "Nama alokasi", 100),
                    nominal = D(numberText(input.nominal, "Alokasi", 2, true));
                const total =
                    (
                        await tx.anggaran.aggregate({
                            where: { usahaId, NOT: { nama } },
                            _sum: { nominal: true },
                        })
                    )._sum.nominal ?? D(0);
                if (total.plus(nominal).gt(await balance(tx, usahaId)))
                    throw new InputError("Total alokasi melebihi saldo kas.");
                await tx.anggaran.upsert({
                    where: { usahaId_nama: { usahaId, nama } },
                    create: { usahaId, nama, nominal },
                    update: { nominal },
                });
                note = `Alokasi ${nama}: Rp${nominal}`;
            } else if (tipe === "pakan") {
                if (!["sak", "kg"].includes(String(input.satuan)))
                    throw new InputError("Satuan harus sak atau kg.");
                const nama = text(input.nama, "Nama pakan", 100);
                await tx.pakanServer.create({
                    data: { usahaId, nama, satuan: String(input.satuan) },
                });
                note = `Jenis pakan ${nama} ditambahkan`;
            } else if (["beliPakan", "pakaiPakan", "saldoPakan"].includes(tipe)) {
                const p = await tx.pakanServer.findFirst({
                    where: { id: text(input.pakanId, "Pakan"), usahaId },
                });
                if (!p) throw new InputError("Pakan tidak ditemukan.");
                const jumlah = D(numberText(input.jumlah, "Jumlah pakan", 3));
                const tanggal = date(input.tanggal);
                let siklusId: string | undefined;
                if (tipe === "pakaiPakan") {
                    const s = await cycle(tx, input.siklusId, usahaId);
                    siklusId = s.id;
                    if (s.tanggalMulai && tanggal < s.tanggalMulai)
                        throw new InputError("Tanggal mendahului awal siklus.");
                    if (p.jumlah.lt(jumlah))
                        throw new InputError("Stok pakan tidak mencukupi.");
                } else if (tipe === "saldoPakan") {
                    if (await tx.mutasiPakan.count({ where: { pakanId: p.id } }))
                        throw new InputError(
                            "Saldo awal hanya boleh sebelum ada mutasi pakan.",
                        );
                } else {
                    const biaya = D(numberText(input.biaya, "Total biaya pembelian"));
                    await cash(
                        tx,
                        usahaId,
                        tanggal,
                        biaya.negated(),
                        "pakan",
                        `Beli ${p.nama}: ${jumlah} ${p.satuan}`,
                    );
                }
                const delta = tipe === "pakaiPakan" ? jumlah.negated() : jumlah;
                await tx.pakanServer.update({
                    where: { id: p.id },
                    data: { jumlah: { increment: delta } },
                });
                note = `${tipe === "beliPakan" ? "Beli" : tipe === "pakaiPakan" ? "Pakai" : "Saldo awal"} ${p.nama}: ${jumlah} ${p.satuan}`;
                await tx.mutasiPakan.create({
                    data: {
                        pakanId: p.id,
                        siklusId,
                        tanggal,
                        jumlah: delta,
                        keterangan: note,
                    },
                });
            } else {
                throw new InputError("Aksi tidak dikenal.");
            }
            await tx.operasi.create({
                data: { id: requestId, usahaId, tipe, keterangan: note },
            });
            return { message: "Berhasil disimpan." };
        },
        { timeout: 15000 },
    );
}
