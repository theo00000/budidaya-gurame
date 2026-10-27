"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export type SamplingState = {
    sukses: boolean;
    pesan: string;
};

export async function simpanSampling(
    _state: SamplingState,
    formData: FormData,
): Promise<SamplingState> {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return {
                sukses: false,
                pesan: "Sesi berakhir. Silakan login kembali.",
            };
        }

        const siklusId = formData.get("siklusId");
        const inputBerat = formData.get("beratRataGram");

        if (
            typeof siklusId !== "string" ||
            !siklusId ||
            typeof inputBerat !== "string"
        ) {
            return { sukses: false, pesan: "Data sampling tidak lengkap." };
        }

        const teks = inputBerat.trim().replace(",", ".");

        if (!/^\d+(\.\d{1,2})?$/.test(teks)) {
            return {
                sukses: false,
                pesan: "Masukkan berat dengan maksimal dua angka desimal.",
            };
        }

        const berat = Number(teks);

        if (!Number.isFinite(berat) || berat <= 0 || berat > 99999999.99) {
            return { sukses: false, pesan: "Berat harus positif dan valid." };
        }

        // Semua syarat diperiksa dalam operasi pembaruan yang sama.
        const hasil = await prisma.siklusBudidaya.updateMany({
            where: {
                id: siklusId,
                status: "AKTIF",
                kolam: {
                    diarsipkanPada: null,
                    usaha: {
                        pemilikId: session.user.id,
                    },
                },
            },
            data: {
                beratRataGram: teks,
            },
        });

        if (hasil.count === 0) {
            return {
                sukses: false,
                pesan: "Siklus aktif tidak ditemukan atau tidak dapat diakses.",
            };
        }
    } catch (error) {
        console.error("[simpanSampling]", error);

        return {
            sukses: false,
            pesan: "Gagal menyimpan sampling. Coba lagi.",
        };
    }

    revalidatePath("/kolam");

    return {
        sukses: true,
        pesan: "Berat rata-rata berhasil diperbarui.",
    };
}