import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function SupportCard() {
  return (
    <Card size="sm" className="overflow-hidden shadow-none group-data-[collapsible=icon]:hidden">
      <CardHeader className="min-w-0 px-4">
        <CardTitle className="truncate text-sm">Catatan data</CardTitle>
        <CardDescription className="line-clamp-4">
          Angka di dashboard ini berasal dari data sintetis yang disusun dari hasil wawancara pemilik (Juni–November
          2026), bukan catatan transaksi asli.
        </CardDescription>
      </CardHeader>
    </Card>
  );
}
