import packageJson from "../../package.json";

export const APP_CONFIG = {
  name: "Ngesteh Yuk",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://ngesteh-yuk.vercel.app",
  repository: "",
  version: packageJson.version,
  copyright: "© 2026, Kelompok TBP Manajemen Rantai Pasok, Sains Data UNS.",
  meta: {
    title: "Dashboard Rantai Pasok Ngesteh Yuk",
    description:
      "Dashboard interaktif analisis rantai pasok dan peramalan porsi harian berbasis machine learning untuk UMKM kuliner Ngesteh Yuk, Surakarta.",
  },
};
