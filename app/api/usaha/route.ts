import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

function json(data: unknown, status = 200) {
    return Response.json(data, {
        status,
        headers: { "Cache-Control": "no-store" },
    });
}

// Membaca daftar usaha milik pengguna yang sedang login.
export async function GET() {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return json({ message: "Silakan login terlebih dahulu." }, 401);
        }

        const daftar = await prisma.usaha.findMany({
            where: {
                pemilikId: session.user.id,
            },
            select: {
                id: true,
                nama: true,
                createdAt: true,
            },
            orderBy: {
                createdAt: "asc",
            },
        });

        return json({ daftar });
    } catch (error) {
        console.error("[GET /api/usaha]", error);
        return json({ message: "Gagal memuat usaha." }, 500);
    }
}

// Membuat usaha baru untuk pengguna yang sedang login.
export async function POST(request: Request) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return json({ message: "Silakan login terlebih dahulu." }, 401);
        }

        // Membatasi permintaan perubahan data ke asal aplikasi sendiri.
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
            return json({ message: "Gunakan format application/json." }, 415);
        }

        let body: unknown;

        try {
            body = await request.json();
        } catch {
            return json({ message: "Format JSON tidak valid." }, 400);
        }

        if (
            !body ||
            typeof body !== "object" ||
            !("nama" in body) ||
            typeof body.nama !== "string"
        ) {
            return json({ message: "Nama usaha wajib diisi." }, 400);
        }

        const nama = body.nama.trim();

        if (nama.length < 2 || nama.length > 100) {
            return json(
                { message: "Nama usaha harus terdiri dari 2–100 karakter." },
                400,
            );
        }

        const pengguna = await prisma.pengguna.findUnique({
            where: { id: session.user.id },
            select: { id: true },
        });

        if (!pengguna) {
            return json(
                { message: "Akun tidak ditemukan. Silakan login ulang." },
                401,
            );
        }

        const usaha = await prisma.usaha.create({
            data: {
                nama,
                // Pemilik selalu dari session, bukan dari input pengguna.
                pemilikId: pengguna.id,
            },
            select: {
                id: true,
                nama: true,
                createdAt: true,
            },
        });

        return json({ usaha }, 201);
    } catch (error) {
        console.error("[POST /api/usaha]", error);
        return json({ message: "Gagal membuat usaha." }, 500);
    }
}
