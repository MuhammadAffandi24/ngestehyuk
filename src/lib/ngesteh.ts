import akurasiJson from "@/data/ngesteh/akurasi.json";
import harianJson from "@/data/ngesteh/harian.json";
import kartuJson from "@/data/ngesteh/kartu.json";
import kpiJson from "@/data/ngesteh/kpi_bulanan.json";
import modelJson from "@/data/ngesteh/model.json";
import paretoJson from "@/data/ngesteh/pareto.json";
import ramalanJson from "@/data/ngesteh/ramalan.json";
import simulasiJson from "@/data/ngesteh/simulasi.json";

export type Hari = {
  tanggal: string;
  hari: string;
  periode: string;
  cuaca: string;
  buka: number;
  disiapkan?: number;
  susulan?: number;
  terjual?: number;
  permintaan?: number;
  tidakTerlayani?: number;
  sisa?: number;
  dibuang?: number;
  bebek?: number;
  esTeh?: number;
  waktuSaji?: number | null;
};

export type KpiBulan = {
  bulan: string;
  hari_buka: number;
  siap: number;
  terjual: number;
  permintaan: number;
  kelebihan: number;
  mae_pemilik: number;
  lead: number;
  tepat_ambil: number;
  cacat: number;
  wait: number;
  tepat_saji: number;
  habis: number;
  tak_terlayani: number;
  kirim_all: number;
  kirim_online: number;
  buang: number;
  buang_pct: number;
};

export type Ramalan = {
  tanggal: string;
  hari: string;
  periode: string;
  cuaca: string;
  permintaan: number;
  pemilik: number;
  ma7: number;
  regresi: number;
  tree: number;
};

export type SimRow = {
  cadangan?: number;
  "Rata-rata disiapkan": number;
  "Kelebihan persiapan (%)": number;
  "Total porsi sisa": number;
  "Hari kehabisan": number;
  "Pembeli tidak terlayani": number;
  "Biaya (Rp)": number;
};

export const harian = harianJson as Hari[];
export const hariBuka = harian.filter((h) => h.buka === 1);
export const kpiBulanan = kpiJson as KpiBulan[];
export const pareto = paretoJson as { masalah: string; frekuensi: number }[];
export const ramalan = ramalanJson as Ramalan[];
export const akurasi = akurasiJson as Record<string, string | number>[];
export const kartu = kartuJson as {
  Periode: string;
  Cuaca: string;
  "Senin-Kamis": number;
  Jumat: number;
  "Sabtu-Minggu": number;
}[];
export const simulasi = simulasiJson as unknown as {
  regresi: SimRow[];
  tree: SimRow[];
  ma7: SimRow[];
  pemilik: SimRow;
  terpilih: Record<string, number>;
};
export const modelLR = modelJson as {
  intercept: number;
  coef: Record<string, number>;
  dasar: Record<string, number>;
};

export const HARGA_PORSI = 6500;

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const BULAN_PANJANG = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export const namaBulan = (ym: string, panjang = false) => {
  const [y, m] = ym.split("-").map(Number);
  return `${(panjang ? BULAN_PANJANG : BULAN)[m - 1]} ${y}`;
};

export const tglPendek = (iso: string) => {
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${BULAN[m - 1]}`;
};

export const tglPanjang = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${BULAN_PANJANG[m - 1]} ${y}`;
};

export const angka = (v: number, desimal = 0) =>
  v.toLocaleString("id-ID", { minimumFractionDigits: desimal, maximumFractionDigits: desimal });

export const rupiah = (v: number) => `Rp${Math.round(v).toLocaleString("id-ID")}`;

export const HARI_KE: Record<string, number> = {
  Senin: 0,
  Selasa: 1,
  Rabu: 2,
  Kamis: 3,
  Jumat: 4,
  Sabtu: 5,
  Minggu: 6,
};

/** Ramalan permintaan dari model regresi linear di laporan (Tabel koefisien BAB III). */
export function ramalRegresi(input: {
  hari: string;
  libur: boolean;
  cuaca: "cerah" | "hujan" | "panas";
  lakuKemarin: number;
  rata7: number;
}) {
  const c = modelLR.coef;
  const hk = HARI_KE[input.hari];
  return (
    modelLR.intercept +
    c.hari_ke * hk +
    c.akhir_pekan * (hk >= 5 ? 1 : 0) +
    c.libur * (input.libur ? 1 : 0) +
    c.hujan * (input.cuaca === "hujan" ? 1 : 0) +
    c.panas * (input.cuaca === "panas" ? 1 : 0) +
    c.laku_kemarin * input.lakuKemarin +
    c.rata7_kemarin * input.rata7
  );
}
