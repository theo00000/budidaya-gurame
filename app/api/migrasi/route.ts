import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { legacyPlan } from "@/lib/server/legacy";
import { InputError, text } from "@/lib/server/validation";
export async function POST(request: Request) {
    const s = await auth();
    if (!s?.user?.id)
        return Response.json({ message: "Silakan login." }, { status: 401 });
    if (
        !process.env.AUTH_URL ||
        request.headers.get("origin") !== new URL(process.env.AUTH_URL).origin
    )
        return Response.json(
            { message: "Asal permintaan tidak valid." },
            { status: 403 },
        );
    try {
        const raw = await request.text();
        if (raw.length > 5000000) throw new InputError("Cadangan maksimal 5 MB.");
        const body = JSON.parse(raw);
        if (!body || typeof body !== "object" || Array.isArray(body))
            throw new InputError("Data tidak valid.");
        const usahaId = text(body.usahaId, "Usaha");
        const plan = legacyPlan(body.data);
        const saldo = plan.transaksi.reduce(
            (a, r) =>
                a.plus(new Prisma.Decimal(r.nominal).mul(r.jenis === "masuk" ? 1 : -1)),
            new Prisma.Decimal(0),
        );
        const alokasi = plan.anggaran.reduce(
            (a, r) => a.plus(r.nominal),
            new Prisma.Decimal(0),
        );
        if (saldo.isNegative())
            throw new InputError(
                "Saldo cadangan negatif. Lengkapi catatan modal di versi lama terlebih dahulu.",
            );
        if (alokasi.gt(saldo))
            throw new InputError(
                "Alokasi cadangan melebihi kas. Koreksi alokasi di versi lama terlebih dahulu.",
            );
        const result = await prisma.$transaction(
            async (tx) => {
                const own = await tx.$queryRaw<
                    { id: string }[]
                >`SELECT id FROM "Usaha" WHERE id=${usahaId} AND "pemilikId"=${s.user.id} FOR UPDATE`;
                if (!own.length) throw new InputError("Usaha tidak ditemukan.");
                if (await tx.arsipLokal.findUnique({ where: { usahaId } }))
                    throw new InputError(
                        "Data lokal untuk usaha ini sudah dimigrasikan.",
                    );
                if (
                    (await tx.kas.count({ where: { usahaId } })) ||
                    (await tx.pakanServer.count({ where: { usahaId } })) ||
                    (await tx.anggaran.count({ where: { usahaId } }))
                )
                    throw new InputError(
                        "Migrasi hanya sebelum kas, jenis pakan, dan alokasi server diisi.",
                    );
                const preview = {
                    saldo: saldo.toString(),
                    transaksi: plan.transaksi.length,
                    pakan: plan.pakan.length,
                    alokasi: plan.anggaran.length,
                    kolamDiarsipkan: plan.kolamCount,
                    panenDiarsipkan: plan.panenCount,
                };
                if (body.commit !== true) return { preview };
                if (body.konfirmasi !== "MIGRASI")
                    throw new InputError("Ketik MIGRASI untuk mengonfirmasi.");
                await tx.arsipLokal.create({
                    data: { usahaId, data: body.data as Prisma.InputJsonValue },
                });
                for (const r of plan.transaksi)
                    await tx.kas.create({
                        data: {
                            usahaId,
                            tanggal: new Date(r.tanggal + "T00:00:00Z"),
                            nominal: new Prisma.Decimal(r.nominal).mul(
                                r.jenis === "masuk" ? 1 : -1,
                            ),
                            kategori: r.kategori,
                            keterangan: r.keterangan,
                        },
                    });
                for (const r of plan.anggaran)
                    await tx.anggaran.create({ data: { usahaId, ...r } });
                for (const r of plan.pakan) {
                    const p = await tx.pakanServer.create({ data: { usahaId, ...r } });
                    await tx.mutasiPakan.create({
                        data: {
                            pakanId: p.id,
                            tanggal: new Date(),
                            jumlah: r.jumlah,
                            keterangan: "Saldo stok saat migrasi; tidak menambah pengeluaran",
                        },
                    });
                }
                await tx.operasi.create({
                    data: {
                        id: crypto.randomUUID(),
                        usahaId,
                        tipe: "migrasi",
                        keterangan:
                            "Catatan kas, alokasi dan saldo stok dimigrasikan; data kolam/panen lama diarsipkan.",
                    },
                });
                return {
                    message: "Migrasi selesai. Kolam aktif tidak ditimpa.",
                    preview,
                };
            },
            { timeout: 30000 },
        );
        return Response.json(result);
    } catch (e) {
        if (e instanceof InputError || e instanceof SyntaxError)
            return Response.json({ message: e.message }, { status: 400 });
        console.error("[migrasi]", e);
        return Response.json(
            { message: "Migrasi gagal; perubahan dibatalkan." },
            { status: 500 },
        );
    }
}
