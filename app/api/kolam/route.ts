import { mutate } from "@/lib/server/manage";
import { InputError } from "@/lib/server/validation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return Response.json(
                { message: "Silakan login terlebih dahulu." },
                { status: 401 },
            );
        }

        const usahaId = new URL(request.url).searchParams.get("usahaId");

        if (!usahaId) {
            return Response.json(
                { message: "ID usaha wajib diisi." },
                { status: 400 },
            );
        }

        const usaha = await prisma.usaha.findFirst({
            where: {
                id: usahaId,
                pemilikId: session.user.id,
            },
            select: { id: true },
        });

        if (!usaha) {
            return Response.json(
                { message: "Usaha tidak ditemukan." },
                { status: 404 },
            );
        }

        const daftar = await prisma.kolam.findMany({
            where: {
                usahaId: usaha.id,
                usaha: {
                    pemilikId: session.user.id,
                },
                diarsipkanPada: null,
            },
            select: {
                id: true,
                usahaId: true,
                nama: true,
                siklus: {
                    where: { status: "AKTIF" },
                    select: {
                        id: true,
                        nama: true,
                        jumlahAwal: true,
                        jumlahTerkini: true,
                        jumlahEstimasi: true,
                        beratRataGram: true,
                        targetPanenMulai: true,
                        targetPanenSelesai: true,
                    },
                },
            },
            orderBy: { nama: "asc" },
        });

        return Response.json(
            { daftar },
            { headers: { "Cache-Control": "no-store" } },
        );
    } catch (error) {
        console.error("[GET /api/kolam]", error);

        return Response.json({ message: "Gagal memuat kolam." }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return Response.json(
                { message: "Silakan login terlebih dahulu." },
                { status: 401 },
            );
        }

        const appUrl = process.env.AUTH_URL;

        if (!appUrl) {
            throw new Error("AUTH_URL belum diatur.");
        }

        if (request.headers.get("origin") !== new URL(appUrl).origin) {
            return Response.json(
                { message: "Asal permintaan tidak diizinkan." },
                { status: 403 },
            );
        }

        const contentType = request.headers
            .get("content-type")
            ?.split(";")[0]
            .trim()
            .toLowerCase();

        if (contentType !== "application/json") {
            return Response.json(
                { message: "Gunakan format application/json." },
                { status: 415 },
            );
        }

        let body: unknown;

        try {
            body = await request.json();
        } catch {
            return Response.json(
                { message: "Format JSON tidak valid." },
                { status: 400 },
            );
        }

        if (
            !body ||
            typeof body !== "object" ||
            !("usahaId" in body) ||
            typeof body.usahaId !== "string" ||
            !("nama" in body) ||
            typeof body.nama !== "string"
        ) {
            return Response.json(
                { message: "ID usaha dan nama kolam wajib diisi." },
                { status: 400 },
            );
        }

        const usahaId = body.usahaId.trim();
        const nama = body.nama.trim();

        if (!usahaId || usahaId.length > 100) {
            return Response.json(
                { message: "ID usaha tidak valid." },
                { status: 400 },
            );
        }

        if (nama.length < 2 || nama.length > 100) {
            return Response.json(
                { message: "Nama kolam harus 2–100 karakter." },
                { status: 400 },
            );
        }

        const usaha = await prisma.usaha.findFirst({
            where: {
                id: usahaId,
                pemilikId: session.user.id,
            },
            select: { id: true },
        });

        if (!usaha) {
            return Response.json(
                { message: "Usaha tidak ditemukan." },
                { status: 404 },
            );
        }

        await mutate(session.user.id, {
            tipe: "kolam",
            usahaId,
            nama,
            requestId: crypto.randomUUID(),
        });
        const kolam = await prisma.kolam.findUnique({
            where: { usahaId_nama: { usahaId, nama } },
            select: { id: true, usahaId: true, nama: true },
        });
        return Response.json({ kolam }, { status: 201 });
    } catch (error) {
        if (error instanceof InputError)
            return Response.json({ message: error.message }, { status: 400 });
        // Constraint unik database mencegah nama kolam ganda.
        if (error instanceof Error && "code" in error && error.code === "P2002") {
            return Response.json(
                { message: "Nama kolam sudah digunakan dalam usaha ini." },
                { status: 409 },
            );
        }

        console.error("[POST /api/kolam]", error);

        return Response.json({ message: "Gagal membuat kolam." }, { status: 500 });
    }
}
