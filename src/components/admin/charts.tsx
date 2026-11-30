"use client";

import dynamic from "next/dynamic";

export type ChartPoint = { label: string; value: number; color?: string };
export type ChartsProps = { type: "weekly" | "donut" | "bars"; data: ChartPoint[] };

// Highcharts renders in the browser only.
const Impl = dynamic(() => import("./charts-impl"), {
  ssr: false,
  loading: () => <div className="placeholder-glow" style={{ height: 260 }} aria-busy="true"><span className="placeholder w-100 h-100 rounded" /></div>,
});

export function Chart(props: ChartsProps) {
  return <Impl {...props} />;
}
