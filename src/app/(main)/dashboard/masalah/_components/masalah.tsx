"use client";

import { useState } from "react";

import { Bar, CartesianGrid, Cell, ComposedChart, Line, ReferenceLine, XAxis, YAxis } from "recharts";

import { PageHeader } from "@/app/(main)/dashboard/_components/ny/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { angka, pareto } from "@/lib/ngesteh";

const PENDEK: Record<string, string> = {
  "Kelebihan persiapan (sisa ≥ 3 porsi)": "Kelebihan persiapan",
  "Waktu penyajian rata-rata > 20 menit": "Saji > 20 menit",
  "Ada porsi dibuang": "Porsi dibuang",
  "Kehabisan stok": "Kehabisan stok",
  "Pengambilan bahan terlambat": "Bahan terlambat",
  "Warung tutup": "Warung tutup",
};

const total = pareto.reduce((a, p) => a + p.frekuensi, 0);
let run = 0;
const data = pareto.map((p) => {
  run += p.frekuensi;
  return {
    masalah: PENDEK[p.masalah] ?? p.masalah,
    lengkap: p.masalah,
    frekuensi: p.frekuensi,
    persen: (p.frekuensi / total) * 100,
    kumulatif: (run / total) * 100,
  };
});
const vital = data.filter((_, i) => i === 0 || data[i - 1].kumulatif < 80).length;

const chartConfig = {
  frekuensi: { label: "Jumlah hari", color: "var(--ny-siap)" },
  kumulatif: { label: "Kumulatif", color: "var(--ny-model)" },
} satisfies ChartConfig;

const FISHBONE = [
  {
    kategori: "Man (orang)",
    sebab: ["Pemilik bekerja seorang diri", "Keputusan porsi dari ingatan", "Fisik cepat lelah"],
  },
  {
    kategori: "Method (cara)",
    sebab: ["Porsi tetap 12–15 setiap hari", "Tidak ada catatan penjualan", "Libur & cuaca tidak diperhitungkan"],
  },
  {
    kategori: "Material (bahan)",
    sebab: ["Ayam turun kualitas bila disimpan", "Sisa kemarin dijual dulu", "Harga bahan terus naik"],
  },
  {
    kategori: "Machine (alat)",
    sebab: ["Tidak ada aplikasi kasir/pencatat", "Motor tidak selalu tersedia", "Riwayat ojol tidak dimanfaatkan"],
  },
];

export function Masalah() {
  const [aktif, setAktif] = useState<number | null>(null);
  const pilih = aktif === null ? null : data[aktif];

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6">
      <PageHeader
        title="Analisis masalah"
        description="Diagram Pareto menghitung berapa hari setiap masalah muncul selama 183 hari pengamatan. Masalah di sebelah kiri garis 80% adalah prioritas perbaikan. Klik batang untuk melihat rinciannya."
      />

      <div className="grid gap-4 md:gap-6 xl:grid-cols-3">
        <Card className="@container/card xl:col-span-2">
          <CardHeader>
            <CardTitle>Diagram Pareto masalah operasional</CardTitle>
            <CardDescription>Batang = jumlah hari masalah terjadi; garis = persentase kumulatif.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="aspect-auto h-80 w-full">
              <ComposedChart data={data} margin={{ top: 12, left: 0, right: 0 }}>
                <CartesianGrid vertical={false} strokeOpacity={0.5} />
                <XAxis dataKey="masalah" tickLine={false} axisLine={false} tickMargin={8} interval={0} fontSize={11} />
                <YAxis yAxisId="f" tickLine={false} axisLine={false} width={32} />
                <YAxis
                  yAxisId="k"
                  orientation="right"
                  domain={[0, 100]}
                  tickLine={false}
                  axisLine={false}
                  width={40}
                  tickFormatter={(v) => `${v}%`}
                />
                <ReferenceLine yAxisId="k" y={80} stroke="var(--ny-habis)" strokeDasharray="4 4" />
                <ChartTooltip
                  cursor={{ fillOpacity: 0.15 }}
                  content={
                    <ChartTooltipContent
                      className="w-56"
                      labelFormatter={(_, p) => p?.[0]?.payload?.lengkap ?? ""}
                      formatter={(value, name, item) => (
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="text-muted-foreground">
                            {name === "frekuensi" ? "Jumlah hari" : "Kumulatif"}
                          </span>
                          <span className="font-medium tabular-nums">
                            {name === "frekuensi"
                              ? `${value} hari (${angka(item.payload.persen, 1)}%)`
                              : `${angka(Number(value), 1)}%`}
                          </span>
                        </div>
                      )}
                    />
                  }
                />
                <Bar
                  yAxisId="f"
                  dataKey="frekuensi"
                  radius={[4, 4, 0, 0]}
                  className="cursor-pointer"
                  onClick={(_, i) => setAktif(i === aktif ? null : i)}
                >
                  {data.map((d, i) => (
                    <Cell
                      key={d.masalah}
                      fill={i < vital ? "var(--color-frekuensi)" : "var(--ny-sisa)"}
                      fillOpacity={aktif === null || aktif === i ? 1 : 0.35}
                    />
                  ))}
                </Bar>
                <Line
                  yAxisId="k"
                  dataKey="kumulatif"
                  type="linear"
                  stroke="var(--color-kumulatif)"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "var(--color-kumulatif)" }}
                />
              </ComposedChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{pilih ? pilih.lengkap : "Ringkasan Pareto"}</CardTitle>
            <CardDescription>
              {pilih ? "Rincian masalah yang dipilih" : `${total} kejadian masalah dari 183 hari pengamatan`}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            {pilih ? (
              <>
                <div className="text-3xl font-medium tabular-nums">{pilih.frekuensi} hari</div>
                <p className="text-muted-foreground">
                  {angka(pilih.persen, 1)}% dari seluruh kejadian; kumulatif sampai masalah ini{" "}
                  {angka(pilih.kumulatif, 1)}%.
                </p>
                <Badge variant={data.indexOf(pilih) < vital ? "default" : "secondary"} className="w-fit">
                  {data.indexOf(pilih) < vital ? "Masuk prioritas (vital few)" : "Di luar 80% pertama"}
                </Badge>
              </>
            ) : (
              <ul className="flex flex-col gap-2">
                {data.map((d, i) => (
                  <li key={d.masalah} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2">
                      <span
                        className="size-2.5 rounded-sm"
                        style={{ background: i < vital ? "var(--ny-siap)" : "var(--ny-sisa)" }}
                      />
                      {d.masalah}
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      {d.frekuensi} · {angka(d.persen, 1)}%
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-muted-foreground border-t pt-3 text-xs">
              {vital} masalah pertama menyumbang {angka(data[vital - 1].kumulatif, 1)}% kejadian. Kelebihan persiapan
              paling sering terjadi, sehingga perbaikan difokuskan pada cara menentukan jumlah porsi.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Akar penyebab kelebihan persiapan (diagram tulang ikan 4M)</CardTitle>
          <CardDescription>Disusun dari wawancara dengan pemilik, 26 November 2026.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {FISHBONE.map((f) => (
            <div key={f.kategori} className="rounded-lg border p-4">
              <div className="mb-2 font-medium">{f.kategori}</div>
              <ul className="text-muted-foreground list-disc space-y-1 pl-4 text-sm">
                {f.sebab.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
