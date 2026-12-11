import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export type StatCardProps = {
  icon: LucideIcon;
  label: string;
  value: string;
  note: string;
  /** perubahan dibanding pembanding; `good` menentukan warna lencana */
  delta?: { text: string; up: boolean; good: boolean };
};

export function StatCard({ icon: Icon, label, value, note, delta }: StatCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <div className="bg-muted text-muted-foreground flex size-7 items-center justify-center rounded-lg border">
            <Icon className="size-4" />
          </div>
        </CardTitle>
        <CardDescription>{label}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <div className="text-3xl leading-none font-medium tracking-tight tabular-nums">{value}</div>
          {delta ? (
            <Badge variant={delta.good ? "default" : "destructive"}>
              {delta.up ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
              {delta.text}
            </Badge>
          ) : null}
        </div>
        <p className="text-muted-foreground text-sm">{note}</p>
      </CardContent>
    </Card>
  );
}

export const STAT_GRID =
  "*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:shadow-xs sm:grid-cols-2 xl:grid-cols-4";
