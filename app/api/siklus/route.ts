import { mutate } from "@/lib/server/manage";
import { InputError } from "@/lib/server/validation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

function json(data: unknown, status = 200) {
    return Response.json(data, {
        status,
        headers: { "Cache-Control": "no-store" },
    });
}

export async function POST(request: Request) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return json({ message: "Silakan login terlebih dahulu." }, 401);
        }

        const appUrl = process.env.AUTH_URL;

        if (!appUrl) {
            throw new Error("AUTH_URL belum diatur.");
        }

        if (request.headers.get("origin") !== new URL(appUrl).origin) {
            return json({ message: "Asal permintaan tidak diizinkan." }, 403);
        }

        const contentType = request.headers
            .get("content-type")
            ?.split(";")[0]
            .trim()
            .toLowerCase();

        if (contentType !== "application/json") {
            return json({ message: "Gunakan application/json." }, 415);
        }

        let body: unknown;

        try {
            body = await request.json();
        } catch {
            return json({ message: "Format JSON tidak valid." }, 400);
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
            return json({ message: "Data siklus tidak valid." }, 400);
        }

        const input = body as Record<string, unknown>;

        if (
            typeof input.kolamId !== "string" ||
            typeof input.nama !== "string" ||
            typeof input.jumlahAwal !== "number" ||
            typeof input.jumlahEstimasi !== "boolean"
        ) {
            return json(
                { message: "Isi kolamId, nama, jumlahAwal, dan jumlahEstimasi." },
                400,
            );
        }

        const kolamId = input.kolamId.trim();
        const nama = input.nama.trim();
        const jumlahAwal = input.jumlahAwal;

        if (!kolamId || kolamId.length > 100) {
            return json({ message: "ID kolam tidak valid." }, 400);
        }

        if (nama.length < 2 || nama.length > 100) {
            return json({ message: "Nama siklus harus 2–100 karakter." }, 400);
        }

        if (
            !Number.isInteger(jumlahAwal) ||
            jumlahAwal <= 0 ||
            jumlahAwal > 2_147_483_647
        ) {
            return json(
                { message: "Jumlah ikan harus bilangan bulat positif." },
                400,
            );
        }

        const mulai = input.targetPanenMulai ?? null;
        const selesai = input.targetPanenSelesai ?? null;
        const formatBulan = /^\d{4}-(0[1-9]|1[0-2])$/;

        for (const bulan of [mulai, selesai]) {
            if (
                bulan !== null &&
                (typeof bulan !== "string" || !formatBulan.test(bulan))
            ) {
                return json(
                    {
                        message: "Target panen harus berformat YYYY-MM, misalnya 2026-12.",
                    },
                    400,
                );
            }
        }

        // Setelah validasi di atas, nilainya hanya string atau null.
        const targetPanenMulai = mulai as string | null;
        const targetPanenSelesai = selesai as string | null;

        if (
            targetPanenSelesai &&
            (!targetPanenMulai || targetPanenSelesai < targetPanenMulai)
        ) {
            return json({ message: "Rentang target panen tidak valid." }, 400);
        }

        if (
            input.catatan != null &&
            (typeof input.catatan !== "string" || input.catatan.length > 2000)
        ) {
            return json({ message: "Catatan maksimal 2.000 karakter." }, 400);
        }

        const catatan =
            typeof input.catatan === "string" ? input.catatan.trim() || null : null;

        const kolam = await prisma.kolam.findFirst({
            where: {
                id: kolamId,
                diarsipkanPada: null,
                usaha: { pemilikId: session.user.id },
            },
            select: { id: true, usahaId: true },
        });

        if (!kolam) {
            return json({ message: "Kolam tidak ditemukan." }, 404);
        }

        const aktif = await prisma.siklusBudidaya.findFirst({
            where: {
                kolamId: kolam.id,
                status: "AKTIF",
            },
            select: { id: true },
        });

        if (aktif) {
            return json({ message: "Kolam ini sudah memiliki siklus aktif." }, 409);
        }

        await mutate(session.user.id, {
            tipe: "siklus",
            usahaId: kolam.usahaId,
            kolamId,
            nama,
            jumlah: jumlahAwal,
            estimasi: input.jumlahEstimasi,
            targetMulai: targetPanenMulai,
            targetSelesai: targetPanenSelesai,
            catatan,
            requestId: crypto.randomUUID(),
        });
        const siklus = await prisma.siklusBudidaya.findFirst({
            where: { kolamId, status: "AKTIF" },
        });
        return json({ siklus }, 201);
    } catch (error) {
        if (error instanceof InputError)
            return json({ message: error.message }, 400);
        // Indeks unik database juga melindungi dari dua request bersamaan.
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            return json(
                { message: "Siklus aktif sudah ada. Refresh daftar kolam." },
                409,
            );
        }

        console.error("[POST /api/siklus]", error);
        return json({ message: "Gagal membuat siklus budidaya." }, 500);
    }
}
