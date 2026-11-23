import * as XLSX from 'xlsx';
import type { Balita, PemeriksaanBalita, IbuHamil, Lansia, PemeriksaanLansia } from '@/types/posyandu';
import { escapeSpreadsheetCell } from './utils';

export interface ExportDataset {
  headers: string[];
  rows: (string | number)[][];
  colWidths: number[];
}

export const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function buildBalitaDataset(
  balitaList: Balita[],
  pemeriksaanList: PemeriksaanBalita[],
  selectedMonth: number,
  selectedYear: number,
  posyanduLabel: string
): ExportDataset {
  const currentMonthName = MONTH_NAMES[selectedMonth - 1] || 'November';
  const targetMonthStr = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;

  const headers = [
    'No', 'NIK Balita', 'Nama Balita', 'Jenis Kelamin', 'Tanggal Lahir', 'Usia Saat Ini (Bulan)',
    'Nama Ibu Kandung', 'Nama Ayah', 'Alamat RT/RW', 'Posyandu', 'Desil Ekonomi',
    'Tanggal Timbang Terakhir', 'Berat Badan (kg)', 'Tinggi/Panjang Badan (cm)', 'Lingkar Kepala (cm)',
    'Cara Ukur', 'Z-Score BB/U (SD)', 'Status Gizi (BB/U)', 'Status KMS (N/T/2T/BGM)',
    'Kenaikan BB (kg)', 'KBM Target (kg)', 'Pemberian Vitamin A', 'Obat Cacing',
    'Status Imunisasi', 'Keluhan Kesehatan', 'Catatan Kader / Rekomendasi MBG',
  ];

  const rows = balitaList.map((b, idx) => {
    const records = pemeriksaanList
      .filter((p) => p.balitaId === b.id)
      .sort((x, y) => new Date(y.tanggalPeriksa).getTime() - new Date(x.tanggalPeriksa).getTime());
    const rec = records.find((p) => p.tanggalPeriksa.startsWith(targetMonthStr)) || records[0];

    return [
      idx + 1,
      String(b.nik),
      escapeSpreadsheetCell(b.nama),
      b.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan',
      b.tanggalLahir,
      rec ? rec.usiaBulan : '-',
      escapeSpreadsheetCell(b.namaIbu),
      escapeSpreadsheetCell(b.namaAyah),
      escapeSpreadsheetCell(b.alamat),
      escapeSpreadsheetCell(b.posyandu || posyanduLabel),
      `Desil ${b.desilEkonomi}`,
      rec ? rec.tanggalPeriksa : 'Belum Ditimbang',
      rec ? rec.beratBadan : '-',
      rec ? rec.tinggiBadan : '-',
      rec ? rec.lingkarKepala : '-',
      rec ? rec.caraUkur : '-',
      rec ? rec.zScoreBBU : '-',
      rec ? rec.statusBBU : '-',
      rec ? rec.statusKMS : 'Belum Ditimbang',
      rec ? rec.kenaikanBB : '-',
      rec ? rec.kbm : '-',
      rec ? (rec.vitaminA ? 'Sudah Diberikan' : 'Belum') : '-',
      rec ? (rec.obatCacing ? 'Sudah Diberikan' : 'Belum') : '-',
      rec ? escapeSpreadsheetCell(rec.imunisasi) : '-',
      rec ? escapeSpreadsheetCell(rec.keluhan) : '-',
      rec
        ? escapeSpreadsheetCell(rec.catatanKader)
        : `Menunggu sesi penimbangan posyandu bulan ${currentMonthName} ${selectedYear}`,
    ];
  });

  const colWidths = [
    6, 22, 26, 15, 16, 14, 24, 24, 30, 24, 15, 18, 15, 16, 16, 14, 16, 18, 16, 15, 15, 16, 15, 18, 22, 45,
  ];
  return { headers, rows, colWidths };
}

export function buildBumilDataset(bumilList: IbuHamil[], posyanduLabel: string): ExportDataset {
  const headers = [
    'No', 'NIK Ibu Hamil', 'Nama Ibu Hamil', 'Tanggal Lahir', 'Nama Suami', 'Alamat Lengkap',
    'Posyandu', 'No WhatsApp / HP', 'HPHT', 'HPL', 'Usia Kehamilan (Minggu)',
    'Gravida (G)', 'Partus (P)', 'Abortus (A)', 'LiLA Awal (cm)', 'LiLA Saat Ini (cm)',
    'Kadar Hb (g/dL)', 'Status Risiko KEK', 'Status Anemia', 'Buku KIA',
    'Konsumsi TTD (Butir)', 'Desil Ekonomi', 'Rencana Intervensi MBG',
  ];

  const rows = bumilList.map((bm, idx) => {
    const isKEK = bm.statusKEK || bm.lilaSaatIni < 23.5;
    return [
      idx + 1,
      String(bm.nik),
      escapeSpreadsheetCell(bm.nama),
      bm.tanggalLahir,
      escapeSpreadsheetCell(bm.namaSuami),
      escapeSpreadsheetCell(bm.alamat),
      escapeSpreadsheetCell(bm.posyandu || posyanduLabel),
      escapeSpreadsheetCell(String(bm.noHp)),
      bm.hpht,
      bm.hpl,
      bm.usiaKehamilanMinggu,
      bm.gravida,
      bm.partus,
      bm.abortus,
      bm.lilaAwal,
      bm.lilaSaatIni,
      bm.hb,
      isKEK ? 'Risiko KEK (Wajib MBG)' : 'Normal',
      bm.statusAnemia ? 'Anemia' : 'Normal',
      bm.bukuKIA ? 'Lengkap & Terverifikasi' : 'Belum Lengkap',
      bm.konsumsiTTD,
      `Desil ${bm.desilEkonomi}`,
      isKEK
        ? 'Alokasi Menu Tambahan Padat Protein & Tablet Tambah Darah Harian'
        : 'Pemantauan Rutin Antenatal',
    ];
  });

  const colWidths = [
    6, 22, 26, 16, 24, 30, 24, 22, 16, 16, 16, 12, 12, 12, 16, 16, 16, 24, 16, 22, 18, 16, 45,
  ];
  return { headers, rows, colWidths };
}

export function buildLansiaDataset(
  lansiaList: Lansia[],
  periksaLansiaList: PemeriksaanLansia[],
  posyanduLabel: string
): ExportDataset {
  const headers = [
    'No', 'NIK Lansia', 'Nama Lansia', 'Jenis Kelamin', 'Tanggal Lahir', 'Usia (Tahun)',
    'Nama Keluarga / Pendamping', 'Alamat Lengkap', 'Posyandu', 'No WhatsApp / Telepon',
    'Golongan Darah', 'Riwayat Komorbid', 'Tanggal Periksa Terakhir', 'Berat Badan (kg)',
    'Tinggi Badan (cm)', 'Indeks Massa Tubuh (IMT)', 'Status Gizi Lansia',
    'Tensi Sistolik (mmHg)', 'Tensi Diastolik (mmHg)', 'Status Tekanan Darah',
    'Gula Darah (mg/dL)', 'Status Gula Darah', 'Kolesterol Total (mg/dL)', 'Asam Urat (mg/dL)',
    'Keluhan Kesehatan', 'Tindakan Edukasi & Rekomendasi Menu MBG Lansia',
  ];

  const rows = lansiaList.map((l, idx) => {
    const lastExam = periksaLansiaList.find((p) => p.lansiaId === l.id);
    return [
      idx + 1,
      String(l.nik),
      escapeSpreadsheetCell(l.nama),
      l.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan',
      l.tanggalLahir,
      l.usiaTahun,
      escapeSpreadsheetCell(l.namaKeluarga),
      escapeSpreadsheetCell(l.alamat),
      escapeSpreadsheetCell(l.posyandu || posyanduLabel),
      escapeSpreadsheetCell(String(l.noHp)),
      l.golonganDarah || '-',
      escapeSpreadsheetCell(Array.isArray(l.riwayatPenyakit) ? l.riwayatPenyakit.join('; ') : String(l.riwayatPenyakit || '-')),
      lastExam ? lastExam.tanggalPeriksa : 'Belum Diperiksa Bulan Ini',
      lastExam ? lastExam.beratBadan : '-',
      lastExam ? lastExam.tinggiBadan : '-',
      lastExam ? lastExam.imt : '-',
      lastExam ? lastExam.statusGizi : '-',
      lastExam ? lastExam.tensiSistolik : '-',
      lastExam ? lastExam.tensiDiastolik : '-',
      lastExam ? lastExam.statusTensi : '-',
      lastExam ? lastExam.gulaDarah : '-',
      lastExam ? lastExam.statusGulaDarah : '-',
      lastExam ? (lastExam.kolesterol ?? '-') : '-',
      lastExam ? (lastExam.asamUrat ?? '-') : '-',
      lastExam ? escapeSpreadsheetCell(lastExam.keluhan) : '-',
      lastExam
        ? escapeSpreadsheetCell(lastExam.tindakanEdukasi)
        : 'Konseling pola makan rendah garam & aktivitas fisik rutin',
    ];
  });

  const colWidths = [
    6, 22, 26, 14, 16, 14, 24, 30, 24, 22, 14, 26, 18, 15, 15, 14, 18, 16, 16, 20, 16, 18, 18, 16, 22, 45,
  ];
  return { headers, rows, colWidths };
}

export function downloadExcelSheet(dataset: ExportDataset, sheetName: string, filename: string): void {
  const ws = XLSX.utils.aoa_to_sheet([dataset.headers, ...dataset.rows]);
  ws['!cols'] = dataset.colWidths.map((w) => ({ wch: w }));

  const range = XLSX.utils.decode_range(ws['!ref'] || 'A1:A1');
  for (let R = range.s.r; R <= range.e.r; ++R) {
    const cellAddress = XLSX.utils.encode_cell({ r: R, c: 1 });
    const cell = ws[cellAddress];
    if (cell && R > 0) {
      cell.t = 's';
      cell.z = '@';
    }
  }

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, filename);
}

export function downloadCsvFile(dataset: ExportDataset, filename: string): void {
  const escapeCsv = (val: string | number, colIdx: number) => {
    const raw = String(val ?? '');
    const safe = escapeSpreadsheetCell(raw);
    const quoted = String(safe).replace(/"/g, '""');
    if (colIdx === 1 && /^\d{10,}$/.test(raw)) {
      return `="""${raw}"""`;
    }
    return `"${quoted}"`;
  };

  let csv = dataset.headers.map((h) => `"${h.replace(/"/g, '""')}"`).join(',') + '\n';
  dataset.rows.forEach((row) => {
    csv += row.map((cell, idx) => escapeCsv(cell, idx)).join(',') + '\n';
  });

  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
