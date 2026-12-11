import type { Metadata } from "next";

import { KartuPorsi } from "./_components/kartu-porsi";

export const metadata: Metadata = { title: "Kartu porsi · Ngesteh Yuk" };

export default function Page() {
  return <KartuPorsi />;
}
