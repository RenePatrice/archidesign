"use client";

import Highcharts from "highcharts";
import "highcharts/modules/accessibility";
import HighchartsReact from "highcharts-react-official";
import type { ChartsProps } from "./charts";

const FONT = "var(--font-inter), system-ui, sans-serif";
const INK = "#1b2420";
const MUTED = "#6b7a72";
const GRID = "rgba(27,36,32,.08)";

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
  legend: { itemStyle: { color: INK, fontWeight: "500" } },
  xAxis: { labels: { style: { color: MUTED } }, lineColor: GRID, tickColor: GRID },
  yAxis: { labels: { style: { color: MUTED } }, gridLineColor: GRID, title: { text: undefined } },
  tooltip: { backgroundColor: "#ffffff", borderColor: GRID, borderRadius: 10, shadow: false, style: { color: INK } },
});

export default function ChartsImpl(props: ChartsProps) {
  let options: Highcharts.Options;
  if (props.type === "weekly") {
    options = {
      chart: { type: "areaspline", height: 260 },
      xAxis: { categories: props.data.map((d) => d.label) },
      yAxis: { allowDecimals: false, min: 0 },
      legend: { enabled: false },
      plotOptions: {
        areaspline: {
          lineWidth: 2.5,
          color: "#1f4a3a",
          fillColor: { linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 }, stops: [[0, "rgba(31,74,58,.28)"], [1, "rgba(31,74,58,0)"]] },
          marker: { radius: 3.5, fillColor: "#e3a23b", lineColor: "#fff", lineWidth: 2 },
        },
      },
      series: [{ type: "areaspline", name: "Demandes", data: props.data.map((d) => d.value) }],
      accessibility: { description: "Nombre de demandes de devis reçues par semaine." },
    };
  } else if (props.type === "donut") {
    options = {
      chart: { type: "pie", height: 260 },
      colors: ["#1f4a3a", "#e3a23b", "#2d5f75", "#9db39a", "#b5483a", "#c8a27c"],
      tooltip: { pointFormat: "<b>{point.y}</b> ({point.percentage:.0f} %)" },
      plotOptions: {
        pie: {
          innerSize: "64%",
          borderWidth: 3,
          borderColor: "#ffffff",
          dataLabels: { enabled: false },
          showInLegend: true,
        },
      },
      legend: { layout: "vertical", align: "right", verticalAlign: "middle", itemMarginBottom: 6 },
      series: [{ type: "pie", name: "Demandes", data: props.data.map((d) => ({ name: d.label, y: d.value })) }],
      accessibility: { description: "Répartition des demandes de devis par pôle." },
    };
  } else {
    options = {
      chart: { type: "bar", height: 260 },
      xAxis: { categories: props.data.map((d) => d.label) },
      yAxis: { allowDecimals: false, min: 0 },
      legend: { enabled: false },
      plotOptions: { bar: { borderRadius: 6, pointPadding: 0.12, groupPadding: 0.08, colorByPoint: true } },
      colors: props.data.map((d) => d.color ?? "#1f4a3a"),
      series: [{ type: "bar", name: "Demandes", data: props.data.map((d) => d.value) }],
      accessibility: { description: "Nombre de demandes par statut." },
    };
  }
  return <HighchartsReact highcharts={Highcharts} options={options} />;
}
