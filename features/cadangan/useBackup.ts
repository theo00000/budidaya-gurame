'use client';

import { useState } from 'react';
import { exportBackup, importBackup } from '@/db/backup';

export function useBackup() {
    const [pesan, setPesan] = useState<{ tipe: 'ok' | 'error'; teks: string } | null>(null);

    const unduh = async () => {
        await exportBackup();
        setPesan({ tipe: 'ok', teks: 'Cadangan berhasil diunduh.' });
    };

    const pulihkan = async (file: File) => {
        try {
            await importBackup(file);
            setPesan({ tipe: 'ok', teks: 'Data berhasil dipulihkan.' });
        } catch (e) {
            setPesan({ tipe: 'error', teks: e instanceof Error ? e.message : 'Gagal memulihkan data.' });
        }
    };

    return { pesan, unduh, pulihkan };
}
