import { db } from '@/db/database';
import { newId } from './id';
import type { Aktivitas } from '@/types';

// Panggil di dalam transaksi Dexie yang menyertakan db.aktivitas
export const catat = (tipe: Aktivitas['tipe'], deskripsi: string, refId?: string) =>
    db.aktivitas.add({ id: newId(), tanggal: new Date().toISOString(), tipe, deskripsi, refId });
