import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Mengompres dan memperkecil resolusi file gambar menggunakan HTML Canvas.
 * Menghasilkan Data URL ringan (< 30 KB) agar aman disimpan di storage.
 */
export function compressImageFile(
  file: File,
  maxWidth = 300,
  maxHeight = 300,
  quality = 0.85
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      resolve('');
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar'));
    reader.onload = (e) => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Gagal memproses gambar'));
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(width, 1);
        canvas.height = Math.max(height, 1);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const isPng = file.type === 'image/png';
        const outputFormat = isPng ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(outputFormat, quality));
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Membersihkan input teks dari tag HTML dan karakter kontrol berbahaya
 * tanpa merusak tanda baca normal (mencegah XSS & double-escaping di React JSX).
 */
export function sanitizeText(input?: string): string {
  if (!input) return '';
  return input
    .replace(/<[^>]*>?/gm, '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim();
}

/**
 * Mencegah CSV/Excel Formula Injection pada sel spreadsheet yang berasal dari input pengguna.
 */
export function escapeSpreadsheetCell(value: unknown): string | number {
  if (typeof value === 'number') return value;
  const text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) {
    return `'${text}`;
  }
  return text;
}

/**
 * Mengembalikan periode bulan dan tahun berjalan secara dinamis.
 */
export function getCurrentPeriod(): { month: number; year: number; monthKey: string } {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  const monthKey = `${year}-${String(month).padStart(2, '0')}`;
  return { month, year, monthKey };
}
