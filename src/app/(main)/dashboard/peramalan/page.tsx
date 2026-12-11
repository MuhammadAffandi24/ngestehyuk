import type { Metadata } from "next";

import { Peramalan } from "./_components/peramalan";

export const metadata: Metadata = { title: "Peramalan & simulasi · Ngesteh Yuk" };

export default function Page() {
  return <Peramalan />;
}
