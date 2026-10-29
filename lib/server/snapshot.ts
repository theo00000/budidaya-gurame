import "server-only";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
export async function snapshot(userId: string) {
    return prisma.$transaction(
        async (tx) => {
            const usaha = await tx.usaha.findMany({
                where: { pemilikId: userId },
                orderBy: { createdAt: "asc" },
            });
            const ids = usaha.map((u) => u.id);
            const [kolam, kas, anggaran, pakan, panen, mutasi, operasi, arsip] =
                await Promise.all([
                    tx.kolam.findMany({
                        where: { usahaId: { in: ids } },
                        include: { siklus: true },
                        orderBy: { nama: "asc" },
                    }),
                    tx.kas.findMany({
                        where: { usahaId: { in: ids } },
                        orderBy: [{ tanggal: "desc" }, { createdAt: "desc" }],
                    }),
                    tx.anggaran.findMany({ where: { usahaId: { in: ids } } }),
                    tx.pakanServer.findMany({
                        where: { usahaId: { in: ids } },
                        orderBy: { nama: "asc" },
                    }),
                    tx.panenServer.findMany({
                        where: { siklus: { kolam: { usahaId: { in: ids } } } },
                        orderBy: { tanggal: "desc" },
                    }),
                    tx.mutasiPakan.findMany({
                        where: { pakan: { usahaId: { in: ids } } },
                        orderBy: { tanggal: "desc" },
                    }),
                    tx.operasi.findMany({
                        where: { usahaId: { in: ids } },
                        orderBy: { createdAt: "desc" },
                    }),
                    tx.arsipLokal.findMany({ where: { usahaId: { in: ids } } }),
                ]);
            return {
                versi: 2,
                usaha,
                kolam,
                kas,
                anggaran,
                pakan,
                panen,
                mutasi,
                operasi,
                arsip,
            };
        },
        {
            isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead,
            timeout: 15000,
        },
    );
}
export type Snapshot = Awaited<ReturnType<typeof snapshot>>;
// Dates and Decimal instances cross the client boundary as JSON strings.
export type ClientSnapshot = {
    versi: number;
    usaha: { id: string; nama: string }[];
    kolam: {
        id: string;
        usahaId: string;
        nama: string;
        diarsipkanPada: string | null;
        siklus: {
            id: string;
            nama: string;
            status: string;
            jumlahTerkini: number;
            jumlahEstimasi: boolean;
            beratRataGram: string | null;
            targetPanenMulai: string | null;
            targetPanenSelesai: string | null;
        }[];
    }[];
    kas: {
        id: string;
        usahaId: string;
        tanggal: string;
        nominal: string;
        kategori: string;
        keterangan: string;
    }[];
    anggaran: { id: string; usahaId: string; nama: string; nominal: string }[];
    pakan: {
        id: string;
        usahaId: string;
        nama: string;
        satuan: string;
        jumlah: string;
    }[];
    panen: {
        id: string;
        siklusId: string;
        tanggal: string;
        beratKg: string;
        hargaPerKg: string;
        total: string;
        ekor: number;
    }[];
    mutasi: {
        id: string;
        pakanId: string;
        siklusId: string | null;
        tanggal: string;
        jumlah: string;
        keterangan: string;
    }[];
    operasi: {
        id: string;
        usahaId: string;
        tipe: string;
        keterangan: string;
        createdAt: string;
    }[];
    arsip: { id: string; usahaId: string; createdAt: string; data: unknown }[];
};
