import type { Metadata } from "next";

import { Penjualan } from "./_components/penjualan";

export const metadata: Metadata = { title: "Penjualan harian · Ngesteh Yuk" };

export default function Page() {
  return <Penjualan />;
}
