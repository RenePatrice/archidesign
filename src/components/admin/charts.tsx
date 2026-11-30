"use client";

import dynamic from "next/dynamic";

export type ChartPoint = { label: string; value: number; color?: string };
export type ChartsProps = {
  type: "weekly" | "donut" | "bars" | "columns";
  data: ChartPoint[];
  /** extra series drawn on the same categories (weekly / columns) */
  series?: { name: string; values: number[]; color?: string }[];
  name?: string;
  height?: number;
  /** values are GNF amounts */
  money?: boolean;
};

// Highcharts renders in the browser only.
const Impl = dynamic(() => import("./charts-impl"), {
  ssr: false,
  loading: () => <div className="placeholder-glow" style={{ height: 240 }} aria-busy="true"><span className="placeholder w-100 h-100 rounded" /></div>,
});

export function Chart(props: ChartsProps) {
  return <Impl {...props} />;
}
