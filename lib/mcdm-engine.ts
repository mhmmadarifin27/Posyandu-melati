import type {
  Balita,
  PemeriksaanBalita,
  IbuHamil,
  IbuMenyusui,
  Lansia,
  PemeriksaanLansia,
  MenuMBG,
  RekomendasiResult,
  SAWStepDetail,
} from '@/types/posyandu';

export interface SAWCriterion {
  kode: string;
  nama: string;
  bobot: number; // 0.0 - 1.0 (total sum = 1.0)
  jenis: 'benefit' | 'cost';
  deskripsi: string;
}

export interface CandidateRawDetail {
  balita?: Balita;
  periksa?: PemeriksaanBalita | PemeriksaanLansia;
  bumil?: IbuHamil;
  busui?: IbuMenyusui;
  lansia?: Lansia;
}

export interface CandidateItem {
  id: string;
  nama: string;
  subjek: 'Balita' | 'Bumil' | 'Busui' | 'Lansia';
  posyandu: string;
  usia: string;
  kriteriaValues: Record<string, number>;
  alasanKlinis: string[];
  rawDetail: CandidateRawDetail;
}

export const KRITERIA_MBG: SAWCriterion[] = [
  {
    kode: 'C1',
    nama: 'Tingkat Defisit Status Gizi (Z-Score / LiLA Bumil-Busui / IMT Lansia)',
    bobot: 0.3,
    jenis: 'benefit',
    deskripsi: 'Semakin parah defisit gizi (Z-score < -2 SD / LiLA < 23.5 cm), semakin tinggi prioritas',
  },
  {
    kode: 'C2',
    nama: 'Tren Penurunan Pertumbuhan / Weight Faltering / ASI Eksklusif',
    bobot: 0.25,
    jenis: 'benefit',
    deskripsi: 'Weight Faltering (100), BGM (95), Gangguan ASI (85), Normal N (20)',
  },
  {
    kode: 'C3',
    nama: 'Komplikasi Fisik & Anemia (Wasting / Anemia Bumil / Tensi Lansia)',
    bobot: 0.2,
    jenis: 'benefit',
    deskripsi: 'Status sangat kurus, anemia, atau hipertensi/gula darah tinggi lansia',
  },
  {
    kode: 'C4',
    nama: 'Kondisi Ekonomi Keluarga (Desil DTKS)',
    bobot: 0.15,
    jenis: 'benefit',
    deskripsi: 'Prioritas keluarga prasejahtera: Desil 1 (100), Desil 2 (80), Desil 3 (60), Desil 4/5 (30)',
  },
  {
    kode: 'C5',
    nama: 'Riwayat Penyakit & Keluhan Fisik',
    bobot: 0.1,
    jenis: 'benefit',
    deskripsi: 'Keluhan batuk kronis, diare, lemas pasca nifas, atau nyeri sendi',
  },
];

function round(num: number, decimals: number = 4): number {
  const factor = Math.pow(10, decimals);
  return Math.round(num * factor) / factor;
}

export function calculateSAW(
  candidates: CandidateItem[],
  criteria: SAWCriterion[] = KRITERIA_MBG
): {
  ranked: { id: string; nama: string; skor: number; rank: number }[];
  steps: SAWStepDetail;
} {
  const m = candidates.length;
  const n = criteria.length;

  if (m === 0) {
    return {
      ranked: [],
      steps: {
        kriteria: criteria,
        alternatif: [],
        matriksKeputusan: [],
        matriksNormalisasi: [],
        matriksTerbobot: [],
        skorAkhir: [],
      },
    };
  }

  const X: number[][] = candidates.map((cand) =>
    criteria.map((crit) => cand.kriteriaValues[crit.kode] ?? 0)
  );

  const colMax: number[] = new Array(n).fill(-Infinity);
  const colMin: number[] = new Array(n).fill(Infinity);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < m; i++) {
      if (X[i][j] > colMax[j]) colMax[j] = X[i][j];
      if (X[i][j] < colMin[j]) colMin[j] = X[i][j];
    }
  }

  const R: number[][] = [];
  const W_R: number[][] = [];
  for (let i = 0; i < m; i++) {
    const rowR: number[] = [];
    const rowWR: number[] = [];
    for (let j = 0; j < n; j++) {
      const val = X[i][j];
      const normVal =
        criteria[j].jenis === 'benefit'
          ? colMax[j] > 0
            ? val / colMax[j]
            : 0
          : val > 0
          ? colMin[j] / val
          : 0;
      rowR.push(round(normVal, 4));
      rowWR.push(round(normVal * criteria[j].bobot, 4));
    }
    R.push(rowR);
    W_R.push(rowWR);
  }

  const finalScores = W_R.map((row) => round(row.reduce((acc, v) => acc + v, 0), 4));
  const ranked = candidates
    .map((c, idx) => ({ id: c.id, nama: c.nama, skor: finalScores[idx], rank: 0 }))
    .sort((a, b) => b.skor - a.skor)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  return {
    ranked,
    steps: {
      kriteria: criteria,
      alternatif: candidates.map((c) => c.nama),
      matriksKeputusan: X,
      matriksNormalisasi: R,
      matriksTerbobot: W_R,
      skorAkhir: ranked,
    },
  };
}

/**
 * Pembangun daftar kandidat SAW terpusat agar tidak terjadi duplikasi antara
 * halaman Rekomendasi MBG Admin Posyandu dan Portal SAW Super Admin.
 */
export function buildSAWCandidates(params: {
  balitaList: Balita[];
  pemeriksaanList: PemeriksaanBalita[];
  bumilList: IbuHamil[];
  busuiList: IbuMenyusui[];
  lansiaList: Lansia[];
  pemeriksaanLansia: PemeriksaanLansia[];
  fallbackPosyandu?: string;
}): CandidateItem[] {
  const {
    balitaList,
    pemeriksaanList,
    bumilList,
    busuiList,
    lansiaList,
    pemeriksaanLansia,
    fallbackPosyandu = 'Posyandu',
  } = params;
  const list: CandidateItem[] = [];

  // 1. Balita
  balitaList.forEach((b) => {
    const history = pemeriksaanList
      .filter((p) => p.balitaId === b.id)
      .sort((x, y) => new Date(y.tanggalPeriksa).getTime() - new Date(x.tanggalPeriksa).getTime());
    const lastP = history[0];
    if (!lastP) return;

    const c1 = lastP.zScoreBBU < -3 ? 100 : lastP.zScoreBBU < -2 ? 80 : lastP.zScoreBBU < -1 ? 40 : 20;
    const c2 = lastP.statusKMS === '2T' ? 100 : lastP.statusKMS === 'BGM' ? 95 : lastP.statusKMS === 'T' ? 70 : 20;
    const c3 = lastP.statusBBTB.includes('Buruk') ? 100 : lastP.statusBBTB.includes('Kurang') ? 75 : 20;
    const c4 = b.desilEkonomi === 1 ? 100 : b.desilEkonomi === 2 ? 80 : 40;
    const c5 = lastP.keluhan && lastP.keluhan !== '-' ? 85 : 20;

    const klinis: string[] = [];
    if (lastP.statusKMS === '2T') klinis.push('Weight Faltering (2T): Kenaikan BB tidak adekuat 2 bulan berurutan');
    if (lastP.zScoreBBU < -3) klinis.push(`Gizi Buruk: Z-score BB/U (${lastP.zScoreBBU} SD) berada di bawah -3 SD (BGM)`);
    else if (lastP.zScoreBBU < -2) klinis.push(`Gizi Kurang: Z-score BB/U (${lastP.zScoreBBU} SD) butuh intervensi MBG`);
    if (lastP.statusKMS === 'BGM') klinis.push('KMS: Titik BB Berada di Bawah Garis Merah');
    if (b.desilEkonomi === 1) klinis.push('Keluarga Prasejahtera (Desil 1 DTKS)');

    list.push({
      id: b.id,
      nama: b.nama,
      subjek: 'Balita',
      posyandu: b.posyandu || fallbackPosyandu,
      usia: `${lastP.usiaBulan} Bulan`,
      kriteriaValues: { C1: c1, C2: c2, C3: c3, C4: c4, C5: c5 },
      alasanKlinis: klinis.length > 0 ? klinis : ['Pemantauan gizi berkala'],
      rawDetail: { balita: b, periksa: lastP },
    });
  });

  // 2. Ibu Hamil
  bumilList.forEach((bm) => {
    const isKEK = bm.statusKEK || bm.lilaSaatIni < 23.5;
    const c1 = isKEK ? 100 : bm.lilaSaatIni < 24.5 ? 60 : 20;
    const c2 = bm.lilaSaatIni < bm.lilaAwal ? 90 : isKEK ? 75 : 30;
    const c3 = bm.statusAnemia || bm.hb < 11 ? 95 : 25;
    const c4 = bm.desilEkonomi === 1 ? 100 : bm.desilEkonomi === 2 ? 80 : 40;
    const c5 = bm.konsumsiTTD < 30 ? 80 : 30;

    const klinis: string[] = [];
    if (isKEK) klinis.push(`Risiko KEK: LiLA ${bm.lilaSaatIni} cm (< 23.5 cm)`);
    if (bm.statusAnemia || bm.hb < 11) klinis.push(`Anemia Kehamilan: Kadar Hb ${bm.hb} g/dL`);
    if (bm.desilEkonomi === 1) klinis.push('Keluarga Prasejahtera (Desil 1 DTKS)');

    list.push({
      id: bm.id,
      nama: bm.nama,
      subjek: 'Bumil',
      posyandu: bm.posyandu || fallbackPosyandu,
      usia: `Hamil ${bm.usiaKehamilanMinggu} Mgg`,
      kriteriaValues: { C1: c1, C2: c2, C3: c3, C4: c4, C5: c5 },
      alasanKlinis: klinis.length > 0 ? klinis : ['Pemantauan antenatal rutin'],
      rawDetail: { bumil: bm },
    });
  });

  // 3. Ibu Menyusui
  busuiList.forEach((bs) => {
    const isKEK = bs.statusKEK || bs.lila < 23.5;
    const c1 = isKEK ? 95 : 30;
    const c2 = !bs.statusAsiEksklusif ? 85 : 35;
    const c3 = !bs.vitaminANifas ? 80 : 25;
    const c4 = bs.desilEkonomi === 1 ? 100 : bs.desilEkonomi === 2 ? 80 : 40;
    const c5 = bs.keluhan && bs.keluhan !== '-' ? 80 : 20;

    const klinis: string[] = [];
    if (isKEK) klinis.push(`Busui KEK: LiLA ${bs.lila} cm (< 23.5 cm)`);
    if (!bs.statusAsiEksklusif) klinis.push('Dukungan ASI Eksklusif & Laktasi');
    if (bs.keluhan && bs.keluhan !== '-') klinis.push(`Keluhan: ${bs.keluhan}`);

    list.push({
      id: bs.id,
      nama: bs.nama,
      subjek: 'Busui',
      posyandu: bs.posyandu || fallbackPosyandu,
      usia: `Bayi ${bs.usiaBayiBulan} Bln`,
      kriteriaValues: { C1: c1, C2: c2, C3: c3, C4: c4, C5: c5 },
      alasanKlinis: klinis.length > 0 ? klinis : ['Dukungan gizi laktasi rutin'],
      rawDetail: { busui: bs },
    });
  });

  // 4. Lansia
  lansiaList.forEach((l) => {
    const history = pemeriksaanLansia
      .filter((p) => p.lansiaId === l.id)
      .sort((x, y) => new Date(y.tanggalPeriksa).getTime() - new Date(x.tanggalPeriksa).getTime());
    const lastL = history[0];
    if (!lastL) return;

    const c1 = lastL.statusGizi === 'Kurus' ? 90 : lastL.statusGizi === 'Obesitas' ? 60 : 25;
    const c2 = lastL.statusGulaDarah.includes('Tinggi') ? 85 : 30;
    const c3 = lastL.statusTensi === 'Hipertensi' ? 95 : lastL.statusTensi === 'Pre-Hipertensi' ? 60 : 25;
    const c4 = 60;
    const c5 = lastL.keluhan && lastL.keluhan !== '-' ? 80 : 20;

    const klinis: string[] = [];
    if (lastL.statusTensi === 'Hipertensi') klinis.push(`Hipertensi: Tensi ${lastL.tensiSistolik}/${lastL.tensiDiastolik} mmHg`);
    if (lastL.statusGulaDarah.includes('Tinggi')) klinis.push(`GDS Tinggi: ${lastL.gulaDarah} mg/dL`);
    if (lastL.statusGizi === 'Kurus') klinis.push(`Gizi Kurang Lansia (IMT ${lastL.imt})`);

    list.push({
      id: l.id,
      nama: l.nama,
      subjek: 'Lansia',
      posyandu: l.posyandu || fallbackPosyandu,
      usia: `${l.usiaTahun} Thn (Lansia)`,
      kriteriaValues: { C1: c1, C2: c2, C3: c3, C4: c4, C5: c5 },
      alasanKlinis: klinis.length > 0 ? klinis : ['Pemeriksaan lansia berkala'],
      rawDetail: { lansia: l, periksa: lastL },
    });
  });

  return list;
}

export function buildSAWRecommendations(
  candidates: CandidateItem[],
  menuList: MenuMBG[],
  kuotaPorsi: number
): { results: RekomendasiResult[]; steps: SAWStepDetail } {
  const sawResult = calculateSAW(candidates, KRITERIA_MBG);

  const defaultBalitaMenu = menuList.find((m) => m.kategori === 'Balita Gizi Kurang') || menuList[0];
  const defaultBumilMenu = menuList.find((m) => m.kategori === 'Bumil KEK') || menuList[0];
  const defaultBusuiMenu = menuList.find((m) => m.kategori === 'Busui Gizi Tambahan') || menuList[0];
  const defaultLansiaMenu = menuList.find((m) => m.kategori === 'Lansia Gizi Khusus') || menuList[0];

  const results: RekomendasiResult[] = sawResult.ranked.map((item) => {
    const cand = candidates.find((c) => c.id === item.id)!;
    const menu =
      cand.subjek === 'Busui'
        ? defaultBusuiMenu
        : cand.subjek === 'Bumil'
        ? defaultBumilMenu
        : cand.subjek === 'Balita'
        ? defaultBalitaMenu
        : defaultLansiaMenu;

    const periksaBalita = cand.subjek === 'Balita' ? (cand.rawDetail.periksa as PemeriksaanBalita | undefined) : undefined;
    const periksaLansia = cand.subjek === 'Lansia' ? (cand.rawDetail.periksa as PemeriksaanLansia | undefined) : undefined;

    return {
      sasaranId: cand.id,
      nama: cand.nama,
      jenisSasaran: cand.subjek,
      usia: cand.usia,
      posyandu: cand.posyandu,
      skorPreferensi: item.skor,
      rank: item.rank,
      prioritas:
        item.rank === 1
          ? 'Sangat Mendesak'
          : item.rank <= 3
          ? 'Prioritas Tinggi'
          : item.rank <= kuotaPorsi
          ? 'Prioritas Sedang'
          : 'Pemantauan Rutin',
      alasanKlinis: cand.alasanKlinis,
      indikatorKunci: {
        zScoreBBU: periksaBalita?.zScoreBBU,
        statusKMS: periksaBalita?.statusKMS,
        lila: cand.rawDetail.bumil?.lilaSaatIni || cand.rawDetail.busui?.lila,
        hb: cand.rawDetail.bumil?.hb,
        tensi: periksaLansia?.statusTensi,
        desilEkonomi: cand.rawDetail.balita?.desilEkonomi || cand.rawDetail.bumil?.desilEkonomi || 2,
      },
      rekomendasiMenu: menu,
      terpilihMBG: item.rank <= kuotaPorsi,
    };
  });

  return { results, steps: sawResult.steps };
}
