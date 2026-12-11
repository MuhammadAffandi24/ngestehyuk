"use client";

import { useState } from "react";

import { Banknote, CalendarX2, PackageX, UserX } from "lucide-react";
import { CartesianGrid, Line, LineChart, ReferenceDot, XAxis, YAxis } from "recharts";

import { PageHeader } from "@/app/(main)/dashboard/_components/ny/page-header";
import { STAT_GRID, StatCard } from "@/app/(main)/dashboard/_components/ny/stat-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { akurasi, angka, ramalan, rupiah, type SimRow, simulasi, tglPanjang, tglPendek } from "@/lib/ngesteh";

type ModelKey = "regresi" | "tree" | "ma7";
const MODEL: Record<ModelKey, { nama: string; namaData: string }> = {
  regresi: { nama: "Regresi linear", namaData: "Regresi linear" },
  tree: { nama: "Decision tree", namaData: "Decision tree" },
  ma7: { nama: "Rata-rata 7 hari", namaData: "Rata-rata 7 hari" },
};

const chartConfig = {
  permintaan: { label: "Permintaan aktual", color: "var(--foreground)" },
  pemilik: { label: "Cara pemilik", color: "var(--ny-siap)" },
  regresi: { label: "Regresi linear", color: "var(--ny-model)" },
  tree: { label: "Decision tree", color: "var(--ny-model-2)" },
  ma7: { label: "Rata-rata 7 hari", color: "var(--ny-laku)" },
} satisfies ChartConfig;

function delta(cur: number, base: number, fmt: (v: number) => string) {
  const d = cur - base;
  if (Math.abs(d) < 0.5) return { text: "sama", up: false, good: true };
  return { text: `${d > 0 ? "+" : "−"}${fmt(Math.abs(d))}`, up: d > 0, good: d < 0 };
}

export function Peramalan() {
  const [garis, setGaris] = useState<string[]>(["pemilik", "regresi"]);
  const [model, setModel] = useState<ModelKey>("regresi");
  const [cadangan, setCadangan] = useState<number>(simulasi.terpilih[MODEL.regresi.namaData]);

  const owner = simulasi.pemilik;
  const sim = simulasi[model].find((s) => s.cadangan === cadangan) as SimRow;
  const terpilih = simulasi.terpilih[MODEL[model].namaData];
  const minMae = Math.min(...akurasi.map((a) => Number(a["MAE (porsi)"])));
  const minRmse = Math.min(...akurasi.map((a) => Number(a["RMSE (porsi)"])));
  const minMape = Math.min(...akurasi.map((a) => Number(a["MAPE (%)"])));
  const tradeoff = simulasi[model].map((s) => ({
    cadangan: `+${s.cadangan}`,
    sisa: s["Total porsi sisa"],
    habis: s["Hari kehabisan"],
  }));

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6">
      <PageHeader
        title="Peramalan & simulasi"
        description="Model dilatih pada data Juni–September (112 hari) lalu diuji pada Oktober–November (59 hari). Bandingkan ramalan dengan permintaan aktual, lalu geser cadangan porsi untuk melihat dampaknya pada sisa, kehabisan, dan biaya."
      />

      <Card className="@container/card">
        <CardHeader>
          <CardTitle>Permintaan aktual vs ramalan</CardTitle>
          <CardDescription>Periode uji 1 Oktober – 30 November 2026 (tanpa cadangan)</CardDescription>
          <CardAction>
            <ToggleGroup
              type="multiple"
              variant="outline"
              size="sm"
              value={garis}
              onValueChange={setGaris}
              aria-label="Pilih garis ramalan"
              className="flex-wrap"
            >
              <ToggleGroupItem value="pemilik">Pemilik</ToggleGroupItem>
              <ToggleGroupItem value="regresi">Regresi</ToggleGroupItem>
              <ToggleGroupItem value="tree">Tree</ToggleGroupItem>
              <ToggleGroupItem value="ma7">MA 7</ToggleGroupItem>
            </ToggleGroup>
          </CardAction>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="aspect-auto h-80 w-full">
            <LineChart data={ramalan} margin={{ top: 8, left: 0, right: 8 }}>
              <CartesianGrid vertical={false} strokeOpacity={0.5} />
              <XAxis
                dataKey="tanggal"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={tglPendek}
              />
              <YAxis tickLine={false} axisLine={false} width={32} />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    className="w-56"
                    labelFormatter={(_, p) => {
                      const d = p?.[0]?.payload;
                      return d ? `${tglPanjang(d.tanggal)} · ${d.periode}, ${d.cuaca}` : "";
                    }}
                    formatter={(value, name) => (
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-muted-foreground">
                          {chartConfig[name as keyof typeof chartConfig]?.label}
                        </span>
                        <span className="font-medium tabular-nums">{angka(Number(value), 1)}</span>
                      </div>
                    )}
                  />
                }
              />
              <ChartLegend content={<ChartLegendContent className="justify-end" />} verticalAlign="top" />
              <Line
                dataKey="permintaan"
                type="linear"
                stroke="var(--color-permintaan)"
                strokeWidth={1.5}
                dot={{ r: 2 }}
              />
              {garis.includes("pemilik") && (
                <Line
                  dataKey="pemilik"
                  type="stepAfter"
                  stroke="var(--color-pemilik)"
                  strokeWidth={1.75}
                  strokeDasharray="5 4"
                  dot={false}
                />
              )}
              {garis.includes("regresi") && (
                <Line dataKey="regresi" type="linear" stroke="var(--color-regresi)" strokeWidth={2} dot={false} />
              )}
              {garis.includes("tree") && (
                <Line dataKey="tree" type="stepAfter" stroke="var(--color-tree)" strokeWidth={2} dot={false} />
              )}
              {garis.includes("ma7") && (
                <Line dataKey="ma7" type="linear" stroke="var(--color-ma7)" strokeWidth={2} dot={false} />
              )}
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Akurasi model pada data uji</CardTitle>
          <CardDescription>
            MAE = rata-rata selisih porsi, RMSE = menghukum selisih besar, MAPE = selisih dalam persen. Angka terkecil
            di setiap kolom ditebalkan.
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Model</TableHead>
                <TableHead className="text-right">MAE (porsi)</TableHead>
                <TableHead className="text-right">RMSE (porsi)</TableHead>
                <TableHead className="text-right">MAPE (%)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {akurasi.map((a) => (
                <TableRow key={String(a.model)} className="tabular-nums">
                  <TableCell className="font-medium">
                    {String(a.model)}
                    {a.model === "Regresi linear" && (
                      <Badge variant="secondary" className="ml-2">
                        dipilih
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className={`text-right ${Number(a["MAE (porsi)"]) === minMae ? "font-semibold" : ""}`}>
                    {angka(Number(a["MAE (porsi)"]), 2)}
                  </TableCell>
                  <TableCell className={`text-right ${Number(a["RMSE (porsi)"]) === minRmse ? "font-semibold" : ""}`}>
                    {angka(Number(a["RMSE (porsi)"]), 2)}
                  </TableCell>
                  <TableCell className={`text-right ${Number(a["MAPE (%)"]) === minMape ? "font-semibold" : ""}`}>
                    {angka(Number(a["MAPE (%)"]), 1)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Simulasi cadangan porsi (Oktober–November)</CardTitle>
          <CardDescription>
            Porsi disiapkan = ramalan model + cadangan, dibulatkan ke atas. Biaya = (porsi sisa + pembeli tak terlayani)
            × Rp6.500. Lencana membandingkan dengan cara pemilik sekarang.
          </CardDescription>
          <CardAction>
            <Select
              value={model}
              onValueChange={(v) => {
                setModel(v as ModelKey);
                setCadangan(simulasi.terpilih[MODEL[v as ModelKey].namaData]);
              }}
            >
              <SelectTrigger size="sm" className="w-40" aria-label="Pilih model">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(MODEL) as ModelKey[]).map((k) => (
                  <SelectItem key={k} value={k}>
                    {MODEL[k].nama}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between text-sm">
              <span>
                Cadangan: <span className="font-semibold tabular-nums">+{cadangan} porsi</span>
              </span>
              <span className="text-muted-foreground">
                Rekomendasi laporan: +{terpilih}, dipilih dari data latih Juni–September
              </span>
            </div>
            <Slider
              min={0}
              max={5}
              step={1}
              value={[cadangan]}
              onValueChange={(v) => setCadangan(v[0])}
              aria-label="Cadangan porsi"
            />
            <div className="text-muted-foreground flex justify-between text-xs tabular-nums">
              {[0, 1, 2, 3, 4, 5].map((b) => (
                <span key={b}>+{b}</span>
              ))}
            </div>
          </div>

          <div className={STAT_GRID}>
            <StatCard
              icon={PackageX}
              label="Total porsi sisa"
              value={`${angka(sim["Total porsi sisa"])}`}
              note={`Cara pemilik: ${angka(owner["Total porsi sisa"])} porsi`}
              delta={delta(sim["Total porsi sisa"], owner["Total porsi sisa"], (v) => angka(v))}
            />
            <StatCard
              icon={CalendarX2}
              label="Hari kehabisan"
              value={`${sim["Hari kehabisan"]} hari`}
              note={`Cara pemilik: ${owner["Hari kehabisan"]} hari`}
              delta={delta(sim["Hari kehabisan"], owner["Hari kehabisan"], (v) => `${angka(v)} hari`)}
            />
            <StatCard
              icon={UserX}
              label="Pembeli tidak terlayani"
              value={`${angka(sim["Pembeli tidak terlayani"])}`}
              note={`Cara pemilik: ${angka(owner["Pembeli tidak terlayani"])} orang`}
              delta={delta(sim["Pembeli tidak terlayani"], owner["Pembeli tidak terlayani"], (v) => angka(v))}
            />
            <StatCard
              icon={Banknote}
              label="Biaya ketidaksesuaian"
              value={rupiah(sim["Biaya (Rp)"])}
              note={`Cara pemilik: ${rupiah(owner["Biaya (Rp)"])}`}
              delta={delta(sim["Biaya (Rp)"], owner["Biaya (Rp)"], rupiah)}
            />
          </div>

          <div>
            <div className="mb-2 text-sm font-medium">
              Tarik-ulur: sisa porsi vs hari kehabisan ({MODEL[model].nama})
            </div>
            <ChartContainer
              config={{
                sisa: { label: "Porsi sisa", color: "var(--ny-sisa)" },
                habis: { label: "Hari kehabisan", color: "var(--ny-habis)" },
              }}
              className="aspect-auto h-56 w-full"
            >
              <LineChart data={tradeoff} margin={{ top: 8, left: 0, right: 0 }}>
                <CartesianGrid vertical={false} strokeOpacity={0.5} />
                <XAxis dataKey="cadangan" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis yAxisId="s" tickLine={false} axisLine={false} width={36} />
                <YAxis yAxisId="h" orientation="right" tickLine={false} axisLine={false} width={28} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent className="justify-end" />} verticalAlign="top" />
                <Line yAxisId="s" dataKey="sisa" stroke="var(--color-sisa)" strokeWidth={2} dot={{ r: 3 }} />
                <Line yAxisId="h" dataKey="habis" stroke="var(--color-habis)" strokeWidth={2} dot={{ r: 3 }} />
                <ReferenceDot
                  yAxisId="s"
                  x={`+${cadangan}`}
                  y={sim["Total porsi sisa"]}
                  r={6}
                  fill="none"
                  stroke="var(--foreground)"
                />
              </LineChart>
            </ChartContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
