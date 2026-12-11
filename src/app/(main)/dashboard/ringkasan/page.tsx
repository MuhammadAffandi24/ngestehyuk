import type { Metadata } from "next";

import { Ringkasan } from "./_components/ringkasan";

export const metadata: Metadata = { title: "Ringkasan KPI · Ngesteh Yuk" };

export default function Page() {
  return <Ringkasan />;
}
