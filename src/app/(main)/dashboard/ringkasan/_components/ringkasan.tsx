"use client";

import { useState } from "react";

import { CalendarX2, Clock, PackageX, Trash2 } from "lucide-react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import { PageHeader } from "@/app/(main)/dashboard/_components/ny/page-header";
import { STAT_GRID, StatCard } from "@/app/(main)/dashboard/_components/ny/stat-card";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { angka, type KpiBulan, kpiBulanan, namaBulan, rupiah } from "@/lib/ngesteh";

type KpiKey = keyof Omit<KpiBulan, "bulan">;

const KPI: { key: KpiKey; label: string; unit: string; desimal: number; lebihKecilBaik: boolean; target?: number }[] = [
  { key: "kelebihan", label: "Kelebihan persiapan", unit: "%", desimal: 1, lebihKecilBaik: true, target: 10 },
  { key: "tepat_saji", label: "Pesanan tersaji ≤ 20 menit", unit: "%", desimal: 1, lebihKecilBaik: false, target: 80 },
  { key: "wait", label: "Rata-rata waktu penyajian", unit: " menit", desimal: 1, lebihKecilBaik: true, target: 15 },
  { key: "habis", label: "Hari kehabisan stok", unit: " hari", desimal: 0, lebihKecilBaik: true },
  { key: "tak_terlayani", label: "Pembeli tidak terlayani", unit: " orang", desimal: 0, lebihKecilBaik: true },
  { key: "buang_pct", label: "Porsi dibuang", unit: "%", desimal: 1, lebihKecilBaik: true },
  { key: "mae_pemilik", label: "Selisih tebakan pemilik (MAE)", unit: " porsi", desimal: 2, lebihKecilBaik: true },
  { key: "lead", label: "Waktu ambil bahan", unit: " jam", desimal: 2, lebihKecilBaik: true },
  { key: "tepat_ambil", label: "Bahan diambil tepat waktu", unit: "%", desimal: 1, lebihKecilBaik: false },
];

const chartConfig = { nilai: { label: "Nilai", color: "var(--ny-siap)" } } satisfies ChartConfig;

function delta(cur: number, prev: number | undefined, lebihKecilBaik: boolean, unit: string, desimal: number) {
  if (prev === undefined) return undefined;
  const d = cur - prev;
  if (Math.abs(d) < 10 ** -desimal / 2) return undefined;
  const up = d > 0;
  return {
    text: `${up ? "+" : ""}${angka(d, desimal)}${unit.trim() === "%" ? " poin" : ""}`,
    up,
    good: lebihKecilBaik ? !up : up,
  };
}

export function Ringkasan() {
  const bulanList = kpiBulanan.map((k) => k.bulan);
  const [bulan, setBulan] = useState(bulanList[bulanList.length - 1]);
  const [kpiKey, setKpiKey] = useState<KpiKey>("kelebihan");

  const idx = bulanList.indexOf(bulan);
  const cur = kpiBulanan[idx];
  const prev = idx > 0 ? kpiBulanan[idx - 1] : undefined;
  const kpi = KPI.find((k) => k.key === kpiKey) ?? KPI[0];
  const data = kpiBulanan.map((k) => ({ bulan: namaBulan(k.bulan), nilai: k[kpiKey] }));
  const pembanding = prev ? `dibanding ${namaBulan(prev.bulan, true)}` : "bulan pertama pengamatan";

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6">
      <PageHeader
        title="Ringkasan KPI"
        description="Kinerja rantai pasok Ngesteh Yuk per bulan, Juni sampai November 2026. Pilih bulan untuk melihat angkanya; lencana menunjukkan perubahan dari bulan sebelumnya (hijau artinya membaik)."
        action={
          <Select value={bulan} onValueChange={setBulan}>
            <SelectTrigger size="sm" className="w-40" aria-label="Pilih bulan">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {bulanList.map((b) => (
                <SelectItem key={b} value={b}>
                  {namaBulan(b, true)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <div className={STAT_GRID}>
        <StatCard
          icon={PackageX}
          label="Kelebihan persiapan"
          value={`${angka(cur.kelebihan, 1)}%`}
          note={`Rata-rata disiapkan ${angka(cur.siap, 1)}, terjual ${angka(cur.terjual, 1)} porsi/hari`}
          delta={delta(cur.kelebihan, prev?.kelebihan, true, "%", 1)}
        />
        <StatCard
          icon={Clock}
          label="Rata-rata waktu penyajian"
          value={`${angka(cur.wait, 1)} mnt`}
          note={`${angka(cur.tepat_saji, 1)}% pesanan tersaji ≤ 20 menit`}
          delta={delta(cur.wait, prev?.wait, true, " menit", 1)}
        />
        <StatCard
          icon={CalendarX2}
          label="Hari kehabisan stok"
          value={`${cur.habis} hari`}
          note={`${cur.tak_terlayani} pembeli tidak terlayani dari ${cur.hari_buka} hari buka`}
          delta={delta(cur.habis, prev?.habis, true, " hari", 0)}
        />
        <StatCard
          icon={Trash2}
          label="Porsi dibuang"
          value={`${cur.buang} porsi`}
          note={`${angka(cur.buang_pct, 1)}% dari porsi disiapkan, senilai ${rupiah(cur.buang * 6500)}`}
          delta={delta(cur.buang, prev?.buang, true, " porsi", 0)}
        />
      </div>
      <p className="text-muted-foreground -mt-2 text-xs">Perbandingan lencana: {pembanding}.</p>

      <Card className="@container/card">
        <CardHeader>
          <CardTitle>Tren KPI bulanan</CardTitle>
          <CardDescription>
            {kpi.label}
            {kpi.target !== undefined ? ` · acuan ${kpi.target}${kpi.unit}` : ""} ·{" "}
            {kpi.lebihKecilBaik ? "makin kecil makin baik" : "makin besar makin baik"}
          </CardDescription>
          <CardAction>
            <Select value={kpiKey} onValueChange={(v) => setKpiKey(v as KpiKey)}>
              <SelectTrigger size="sm" className="w-60" aria-label="Pilih KPI">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {KPI.map((k) => (
                  <SelectItem key={k.key} value={k.key}>
                    {k.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardAction>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="aspect-auto h-72 w-full">
            <LineChart data={data} margin={{ top: 12, left: 4, right: 12 }}>
              <CartesianGrid vertical={false} strokeOpacity={0.5} />
              <XAxis dataKey="bulan" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis tickLine={false} axisLine={false} width={40} tickFormatter={(v) => angka(Number(v), 0)} />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    formatter={(v) => (
                      <span className="font-medium tabular-nums">
                        {angka(Number(v), kpi.desimal)}
                        {kpi.unit}
                      </span>
                    )}
                  />
                }
              />
              <Line
                dataKey="nilai"
                type="monotone"
                stroke="var(--color-nilai)"
                strokeWidth={2}
                dot={{ r: 3.5, fill: "var(--color-nilai)" }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tabel KPI per bulan</CardTitle>
          <CardDescription>
            Bulan yang dipilih ditandai. Juli–Agustus adalah libur semester, jadi penjualan turun.
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bulan</TableHead>
                <TableHead className="text-right">Hari buka</TableHead>
                <TableHead className="text-right">Disiapkan/hari</TableHead>
                <TableHead className="text-right">Terjual/hari</TableHead>
                <TableHead className="text-right">Kelebihan</TableHead>
                <TableHead className="text-right">Waktu saji</TableHead>
                <TableHead className="text-right">≤ 20 menit</TableHead>
                <TableHead className="text-right">Kehabisan</TableHead>
                <TableHead className="text-right">Dibuang</TableHead>
                <TableHead className="text-right">Ongkir online</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {kpiBulanan.map((k) => (
                <TableRow
                  key={k.bulan}
                  data-state={k.bulan === bulan ? "selected" : undefined}
                  className="cursor-pointer tabular-nums"
                  onClick={() => setBulan(k.bulan)}
                >
                  <TableCell className="font-medium">{namaBulan(k.bulan, true)}</TableCell>
                  <TableCell className="text-right">{k.hari_buka}</TableCell>
                  <TableCell className="text-right">{angka(k.siap, 1)}</TableCell>
                  <TableCell className="text-right">{angka(k.terjual, 1)}</TableCell>
                  <TableCell className="text-right">{angka(k.kelebihan, 1)}%</TableCell>
                  <TableCell className="text-right">{angka(k.wait, 1)} mnt</TableCell>
                  <TableCell className="text-right">{angka(k.tepat_saji, 1)}%</TableCell>
                  <TableCell className="text-right">{k.habis} hari</TableCell>
                  <TableCell className="text-right">{k.buang}</TableCell>
                  <TableCell className="text-right">{rupiah(k.kirim_online)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
