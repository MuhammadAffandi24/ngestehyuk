"use client";

import { useMemo, useState } from "react";

import { CalendarX2, CookingPot, PackageX, ShoppingBag } from "lucide-react";
import { Bar, CartesianGrid, ComposedChart, Line, Scatter, XAxis, YAxis } from "recharts";

import { PageHeader } from "@/app/(main)/dashboard/_components/ny/page-header";
import { STAT_GRID, StatCard } from "@/app/(main)/dashboard/_components/ny/stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { angka, harian, hariBuka, namaBulan, tglPanjang, tglPendek } from "@/lib/ngesteh";

const chartConfig = {
  disiapkan: { label: "Disiapkan", color: "var(--ny-siap)" },
  terjual: { label: "Terjual", color: "var(--ny-laku)" },
  sisa: { label: "Sisa", color: "var(--ny-sisa)" },
  habis: { label: "Kehabisan", color: "var(--ny-habis)" },
} satisfies ChartConfig;

const bulanList = Array.from(new Set(harian.map((h) => h.tanggal.slice(0, 7))));

export function Penjualan() {
  const [periode, setPeriode] = useState("semua");
  const [cuaca, setCuaca] = useState("semua");
  const [bulan, setBulan] = useState("semua");

  const rows = useMemo(
    () =>
      hariBuka.filter(
        (h) =>
          (periode === "semua" || h.periode === periode) &&
          (cuaca === "semua" || h.cuaca === cuaca) &&
          (bulan === "semua" || h.tanggal.startsWith(bulan)),
      ),
    [periode, cuaca, bulan],
  );

  const data = rows.map((h) => ({
    tanggal: h.tanggal,
    disiapkan: h.disiapkan,
    terjual: h.terjual,
    sisa: h.sisa,
    habis: (h.tidakTerlayani ?? 0) > 0 ? (h.disiapkan ?? 0) + (h.susulan ?? 0) + 1.5 : null,
    tidakTerlayani: h.tidakTerlayani,
    cuaca: h.cuaca,
    periode: h.periode,
  }));

  const n = rows.length || 1;
  const sum = (k: "disiapkan" | "terjual" | "sisa" | "dibuang" | "tidakTerlayani") =>
    rows.reduce((a, h) => a + (h[k] ?? 0), 0);
  const hariHabis = rows.filter((h) => (h.tidakTerlayani ?? 0) > 0).length;
  const totalSiap = sum("disiapkan");

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6">
      <PageHeader
        title="Penjualan harian"
        description="Porsi ayam yang disiapkan, terjual, dan tersisa setiap hari buka. Titik merah menandai hari ketika ada pembeli yang tidak kebagian. Saring menurut periode kuliah atau libur, cuaca, dan bulan."
        action={
          <>
            <ToggleGroup
              type="single"
              variant="outline"
              size="sm"
              value={periode}
              onValueChange={(v) => v && setPeriode(v)}
              aria-label="Periode akademik"
            >
              <ToggleGroupItem value="semua">Semua</ToggleGroupItem>
              <ToggleGroupItem value="kuliah">Kuliah</ToggleGroupItem>
              <ToggleGroupItem value="libur">Libur</ToggleGroupItem>
            </ToggleGroup>
            <Select value={cuaca} onValueChange={setCuaca}>
              <SelectTrigger size="sm" className="w-36" aria-label="Cuaca">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="semua">Semua cuaca</SelectItem>
                <SelectItem value="cerah">Cerah</SelectItem>
                <SelectItem value="panas">Panas</SelectItem>
                <SelectItem value="hujan">Hujan</SelectItem>
              </SelectContent>
            </Select>
            <Select value={bulan} onValueChange={setBulan}>
              <SelectTrigger size="sm" className="w-36" aria-label="Bulan">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="semua">Semua bulan</SelectItem>
                {bulanList.map((b) => (
                  <SelectItem key={b} value={b}>
                    {namaBulan(b, true)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        }
      />

      <div className={STAT_GRID}>
        <StatCard
          icon={CookingPot}
          label="Rata-rata disiapkan"
          value={`${angka(totalSiap / n, 1)} porsi`}
          note={`Dari ${rows.length} hari buka yang cocok dengan saringan`}
        />
        <StatCard
          icon={ShoppingBag}
          label="Rata-rata terjual"
          value={`${angka(sum("terjual") / n, 1)} porsi`}
          note={`Permintaan termasuk yang tak terlayani: ${angka((sum("terjual") + sum("tidakTerlayani")) / n, 1)}`}
        />
        <StatCard
          icon={PackageX}
          label="Total porsi sisa"
          value={`${angka(sum("sisa"))} porsi`}
          note={`${angka(totalSiap ? (sum("sisa") / totalSiap) * 100 : 0, 1)}% dari yang disiapkan; ${sum("dibuang")} akhirnya dibuang`}
        />
        <StatCard
          icon={CalendarX2}
          label="Hari kehabisan"
          value={`${hariHabis} hari`}
          note={`${sum("tidakTerlayani")} pembeli tidak kebagian`}
        />
      </div>

      <Card className="@container/card">
        <CardHeader>
          <CardTitle>Disiapkan, terjual, dan sisa per hari</CardTitle>
          <CardDescription>
            Batang oranye = porsi disiapkan, batang abu = sisa, garis hijau = terjual. Arahkan kursor ke grafik untuk
            melihat angka per hari.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {rows.length === 0 ? (
            <p className="text-muted-foreground py-16 text-center text-sm">
              Tidak ada hari yang cocok dengan saringan ini.
            </p>
          ) : (
            <ChartContainer config={chartConfig} className="aspect-auto h-80 w-full">
              <ComposedChart data={data} margin={{ top: 8, left: 0, right: 8 }} barGap={0}>
                <CartesianGrid vertical={false} strokeOpacity={0.5} />
                <XAxis
                  dataKey="tanggal"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={32}
                  tickFormatter={tglPendek}
                />
                <YAxis tickLine={false} axisLine={false} width={32} allowDecimals={false} />
                <ChartTooltip
                  cursor={{ fillOpacity: 0.15 }}
                  content={
                    <ChartTooltipContent
                      className="w-52"
                      labelFormatter={(_, p) => {
                        const d = p?.[0]?.payload;
                        return d ? `${tglPanjang(d.tanggal)} · ${d.periode}, ${d.cuaca}` : "";
                      }}
                      formatter={(value, name, item) => {
                        if (name === "habis")
                          return (
                            <span className="font-medium text-(--ny-habis)">
                              {item.payload.tidakTerlayani} pembeli tidak terlayani
                            </span>
                          );
                        return (
                          <div className="flex w-full items-center justify-between gap-2">
                            <span className="text-muted-foreground">
                              {chartConfig[name as keyof typeof chartConfig]?.label}
                            </span>
                            <span className="font-medium tabular-nums">{value} porsi</span>
                          </div>
                        );
                      }}
                    />
                  }
                />
                <ChartLegend content={<ChartLegendContent className="justify-end" />} verticalAlign="top" />
                <Bar dataKey="disiapkan" fill="var(--color-disiapkan)" radius={[3, 3, 0, 0]} fillOpacity={0.85} />
                <Bar dataKey="sisa" fill="var(--color-sisa)" radius={[3, 3, 0, 0]} />
                <Line dataKey="terjual" type="linear" stroke="var(--color-terjual)" strokeWidth={1.75} dot={false} />
                <Scatter dataKey="habis" fill="var(--color-habis)" shape="circle" legendType="circle" />
              </ComposedChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
