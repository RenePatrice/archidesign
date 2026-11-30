"use client";

import Highcharts from "highcharts";
import "highcharts/modules/accessibility";
import HighchartsReact from "highcharts-react-official";
import { useSyncExternalStore } from "react";
import type { ChartsProps } from "./charts";

const FONT = "var(--font-inter), system-ui, sans-serif";

Highcharts.setOptions({
  lang: {
    decimalPoint: ",",
    thousandsSep: " ",
    months: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
    shortMonths: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
    weekdays: ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"],
  },
  chart: { style: { fontFamily: FONT }, backgroundColor: "transparent", spacing: [8, 4, 8, 4] },
  title: { text: undefined },
  credits: { enabled: false },
});

// follow the back-office colour mode (data-bs-theme on <html>)
function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-bs-theme"] });
  return () => mo.disconnect();
}
const isDark = () => document.documentElement.getAttribute("data-bs-theme") === "dark";

export default function ChartsImpl(props: ChartsProps) {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  const ink = dark ? "#e6ebe8" : "#1b2420";
  const muted = dark ? "#929c96" : "#6b746f";
  const grid = dark ? "rgba(255,255,255,.07)" : "rgba(27,36,32,.07)";
  const surface = dark ? "#151b18" : "#ffffff";
  const green = dark ? "#5fbf93" : "#1f4a3a";
  const height = props.height ?? 240;

  const base: Highcharts.Options = {
    legend: { itemStyle: { color: ink, fontWeight: "500" }, itemHoverStyle: { color: ink } },
    xAxis: { labels: { style: { color: muted } }, lineColor: grid, tickColor: grid },
    yAxis: { labels: { style: { color: muted } }, gridLineColor: grid, title: { text: undefined } },
    tooltip: {
      backgroundColor: surface,
      borderColor: grid,
      borderRadius: 10,
      shadow: false,
      style: { color: ink },
      ...(props.money ? { valueSuffix: " GNF" } : {}),
    },
  };

  let options: Highcharts.Options;
  if (props.type === "weekly" || props.type === "columns") {
    const extra = (props.series ?? []).map((s, i) => ({
      type: "spline" as const,
      name: s.name,
      data: s.values,
      color: s.color ?? ["#e3a23b", "#2d5f75"][i % 2],
      lineWidth: 2,
      marker: { enabled: false },
      dashStyle: "ShortDash" as const,
    }));
    options = {
      ...base,
      chart: { type: props.type === "weekly" ? "areaspline" : "column", height },
      xAxis: { ...(base.xAxis as object), categories: props.data.map((d) => d.label) },
      yAxis: { ...(base.yAxis as object), allowDecimals: false, min: 0 },
      legend: { ...(base.legend as object), enabled: extra.length > 0, align: "right", verticalAlign: "top", symbolRadius: 3 },
      plotOptions: {
        areaspline: {
          lineWidth: 2.5,
          color: green,
          fillColor: {
            linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
            stops: [
              [0, dark ? "rgba(95,191,147,.28)" : "rgba(31,74,58,.22)"],
              [1, "rgba(31,74,58,0)"],
            ],
          },
          marker: { radius: 3.5, fillColor: "#e3a23b", lineColor: surface, lineWidth: 2 },
        },
        column: { borderRadius: 6, borderWidth: 0, color: green, pointPadding: 0.12, groupPadding: 0.12 },
      },
      series: [{ type: props.type === "weekly" ? "areaspline" : "column", name: props.name ?? "Total", data: props.data.map((d) => d.value) }, ...extra],
      accessibility: { description: `${props.name ?? "Valeurs"} par semaine.` },
    };
  } else if (props.type === "donut") {
    options = {
      ...base,
      chart: { type: "pie", height },
      colors: [green, "#e3a23b", "#2d5f75", "#9db39a", "#b5483a", "#c8a27c"],
      tooltip: { ...(base.tooltip as object), pointFormat: "<b>{point.y}</b> ({point.percentage:.0f} %)" },
      plotOptions: { pie: { innerSize: "68%", borderWidth: 3, borderColor: surface, borderRadius: 6, dataLabels: { enabled: false }, showInLegend: true } },
      legend: { ...(base.legend as object), layout: "vertical", align: "right", verticalAlign: "middle", itemMarginBottom: 6 },
      series: [{ type: "pie", name: props.name ?? "Total", data: props.data.map((d) => ({ name: d.label, y: d.value })) }],
      accessibility: { description: `Répartition — ${props.name ?? "valeurs"}.` },
    };
  } else {
    options = {
      ...base,
      chart: { type: "bar", height },
      xAxis: { ...(base.xAxis as object), categories: props.data.map((d) => d.label) },
      yAxis: { ...(base.yAxis as object), allowDecimals: false, min: 0 },
      legend: { enabled: false },
      plotOptions: { bar: { borderRadius: 6, borderWidth: 0, pointPadding: 0.12, groupPadding: 0.08, colorByPoint: true } },
      colors: props.data.map((d) => d.color ?? green),
      series: [{ type: "bar", name: props.name ?? "Total", data: props.data.map((d) => d.value) }],
      accessibility: { description: `${props.name ?? "Valeurs"} par catégorie.` },
    };
  }
  return <HighchartsReact highcharts={Highcharts} options={options} />;
}
