import { CalendarDays, ChartNoAxesCombined, ClipboardList, Gauge, type LucideIcon, TriangleAlert } from "lucide-react";

export type NavBadge = "new" | "updated" | "soon";

export interface NavSubItem {
  id: string;
  title: string;
  url: string;
  icon?: LucideIcon;
  badge?: NavBadge;
  disabled?: boolean;
  newTab?: boolean;
}

interface NavItemBase {
  id: string;
  title: string;
  icon?: LucideIcon;
  badge?: NavBadge;
  disabled?: boolean;
  newTab?: boolean;
}

export interface NavMainLinkItem extends NavItemBase {
  url: string;
  subItems?: never;
}

export interface NavMainParentItem extends NavItemBase {
  subItems: NavSubItem[];
}

export type NavMainItem = NavMainLinkItem | NavMainParentItem;

export interface NavGroup {
  id: number;
  label?: string;
  items: NavMainItem[];
}

export const sidebarItems: NavGroup[] = [
  {
    id: 1,
    label: "Kondisi saat ini",
    items: [
      { id: "ringkasan", title: "Ringkasan KPI", url: "/dashboard/ringkasan", icon: Gauge },
      { id: "penjualan", title: "Penjualan harian", url: "/dashboard/penjualan", icon: CalendarDays },
      { id: "masalah", title: "Analisis masalah", url: "/dashboard/masalah", icon: TriangleAlert },
    ],
  },
  {
    id: 2,
    label: "Usulan perbaikan",
    items: [
      { id: "peramalan", title: "Peramalan & simulasi", url: "/dashboard/peramalan", icon: ChartNoAxesCombined },
      { id: "kartu-porsi", title: "Kartu porsi", url: "/dashboard/kartu-porsi", icon: ClipboardList },
    ],
  },
];
