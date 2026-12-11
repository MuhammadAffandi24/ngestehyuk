"use client";

import { useState } from "react";

import { PageHeader } from "@/app/(main)/dashboard/_components/ny/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { angka, HARI_KE, kartu, modelLR, ramalRegresi, simulasi } from "@/lib/ngesteh";

type Cuaca = "cerah" | "hujan" | "panas";
const CADANGAN = simulasi.terpilih["Regresi linear"];
const KOLOM = ["Senin-Kamis", "Jumat", "Sabtu-Minggu"] as const;

function kolomHari(hari: string) {
  if (HARI_KE[hari] <= 3) return "Senin-Kamis";
  if (hari === "Jumat") return "Jumat";
  return "Sabtu-Minggu";
}
const kapital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function KartuPorsi() {
  const [hari, setHari] = useState("Selasa");
  const [periode, setPeriode] = useState<"kuliah" | "libur">("kuliah");
  const [cuaca, setCuaca] = useState<Cuaca>("cerah");
  const dasar = modelLR.dasar[periode === "libur" ? "1" : "0"];
  const [laku, setLaku] = useState<string>(String(dasar));
  const [rata7, setRata7] = useState<string>(String(dasar));

  const ubahPeriode = (p: "kuliah" | "libur") => {
    setPeriode(p);
    const d = modelLR.dasar[p === "libur" ? "1" : "0"];
    setLaku(String(d));
    setRata7(String(d));
  };

  const ramal = ramalRegresi({
    hari,
    libur: periode === "libur",
    cuaca,
    lakuKemarin: Number(laku) || 0,
    rata7: Number(rata7) || 0,
  });
  const porsi = Math.max(0, Math.ceil(ramal + CADANGAN));

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6">
      <PageHeader
        title="Kartu porsi"
        description="Alat bantu untuk pemilik: pilih hari, periode, dan cuaca, lalu lihat berapa porsi ayam yang sebaiknya disiapkan pagi itu. Hitungannya memakai model regresi linear ditambah cadangan yang dipilih di laporan."
      />

      <div className="grid gap-4 md:gap-6 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle>Hitung porsi hari ini</CardTitle>
            <CardDescription>
              Isi penjualan kemarin dan rata-rata 7 hari terakhir bila ada; kalau tidak, pakai angka bawaan.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>Hari</Label>
              <Select value={hari} onValueChange={setHari}>
                <SelectTrigger className="w-full" aria-label="Hari">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(HARI_KE).map((h) => (
                    <SelectItem key={h} value={h}>
                      {h}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Periode</Label>
              <ToggleGroup
                type="single"
                variant="outline"
                value={periode}
                onValueChange={(v) => v && ubahPeriode(v as "kuliah" | "libur")}
                className="w-full *:flex-1"
              >
                <ToggleGroupItem value="kuliah">Kuliah</ToggleGroupItem>
                <ToggleGroupItem value="libur">Libur</ToggleGroupItem>
              </ToggleGroup>
            </div>
            <div className="grid gap-2 sm:col-span-2">
              <Label>Perkiraan cuaca</Label>
              <ToggleGroup
                type="single"
                variant="outline"
                value={cuaca}
                onValueChange={(v) => v && setCuaca(v as Cuaca)}
                className="w-full *:flex-1"
              >
                <ToggleGroupItem value="cerah">Cerah</ToggleGroupItem>
                <ToggleGroupItem value="panas">Panas</ToggleGroupItem>
                <ToggleGroupItem value="hujan">Hujan</ToggleGroupItem>
              </ToggleGroup>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="laku">Terjual kemarin (porsi)</Label>
              <Input id="laku" type="number" min={0} max={40} value={laku} onChange={(e) => setLaku(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="rata7">Rata-rata 7 hari terakhir</Label>
              <Input
                id="rata7"
                type="number"
                min={0}
                max={40}
                step={0.1}
                value={rata7}
                onChange={(e) => setRata7(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="from-primary/5 to-card bg-linear-to-t xl:col-span-2">
          <CardHeader>
            <CardTitle>Siapkan</CardTitle>
            <CardDescription>
              {hari}, {periode}, {cuaca}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-baseline gap-2">
              <span className="text-7xl leading-none font-semibold tracking-tight tabular-nums">{porsi}</span>
              <span className="text-muted-foreground text-lg">porsi ayam</span>
            </div>
            <dl className="grid grid-cols-2 gap-y-1 text-sm">
              <dt className="text-muted-foreground">Ramalan permintaan</dt>
              <dd className="text-right tabular-nums">{angka(ramal, 1)} porsi</dd>
              <dt className="text-muted-foreground">Cadangan</dt>
              <dd className="text-right tabular-nums">+{CADANGAN} porsi</dd>
              <dt className="text-muted-foreground">Dibulatkan ke atas</dt>
              <dd className="text-right font-medium tabular-nums">{porsi} porsi</dd>
            </dl>
            <p className="text-muted-foreground border-t pt-3 text-xs">
              Kalau ternyata habis sebelum tutup, pemilik masih bisa memasak porsi susulan seperti biasa.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Kartu porsi untuk ditempel di dapur</CardTitle>
          <CardDescription>
            Versi cetak tanpa perlu menghitung. Memakai penjualan khas tiap periode ({modelLR.dasar["0"]} porsi saat
            kuliah, {modelLR.dasar["1"]} saat libur). Sel yang sesuai pilihan di atas ditandai; angkanya bisa beda 1
            porsi dari kalkulator karena kalkulator memakai hari dan penjualan yang persis.
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Periode</TableHead>
                <TableHead>Cuaca</TableHead>
                {KOLOM.map((k) => (
                  <TableHead key={k} className="text-right">
                    {k}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {kartu.map((r) => {
                const barisAktif = r.Periode.toLowerCase() === periode && r.Cuaca.toLowerCase() === cuaca;
                return (
                  <TableRow key={`${r.Periode}-${r.Cuaca}`} className="tabular-nums">
                    <TableCell className="font-medium">{r.Periode}</TableCell>
                    <TableCell>{kapital(r.Cuaca)}</TableCell>
                    {KOLOM.map((k) => {
                      const aktif = barisAktif && kolomHari(hari) === k;
                      return (
                        <TableCell key={k} className="text-right">
                          <span
                            className={
                              aktif ? "bg-primary text-primary-foreground rounded-md px-2 py-0.5 font-semibold" : ""
                            }
                          >
                            {r[k]}
                          </span>
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
