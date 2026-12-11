import type { Metadata } from "next";

import { Masalah } from "./_components/masalah";

export const metadata: Metadata = { title: "Analisis masalah · Ngesteh Yuk" };

export default function Page() {
  return <Masalah />;
}
