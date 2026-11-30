"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import DataTable from "datatables.net-react";
import DT from "datatables.net-bs5";
import "datatables.net-responsive-bs5";
import { MessageBadge, QuoteBadge } from "./ui";
import type { DataGridProps } from "./data-table";

// register the Bootstrap 5 styling (DataTables plugin API, not a React hook)
const registerStyling = DataTable.use.bind(DataTable);
registerStyling(DT);

const dateFmt = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric", timeZone: "Africa/Conakry" });
const dateTimeFmt = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Conakry",
});

const language = {
  decimal: ",",
  emptyTable: "Aucune donnée",
  info: "_START_ à _END_ sur _TOTAL_",
  infoEmpty: "0 élément",
  infoFiltered: "(filtré sur _MAX_)",
  lengthMenu: "_MENU_ par page",
  loadingRecords: "Chargement…",
  search: "",
  searchPlaceholder: "Rechercher…",
  zeroRecords: "Aucun résultat",
  paginate: { first: "«", last: "»", next: "›", previous: "‹" },
  aria: { orderable: "Trier par cette colonne", orderableReverse: "Inverser le tri" },
};

type Row = Record<string, unknown> & { id?: string };

/** Renders one cell from a serialisable column description (React escapes all text). */
function cell(kind: string | undefined, value: unknown, row: Row, href?: string, sub?: string): ReactNode {
  const text = value == null || value === "" ? "—" : String(value);
  let content: ReactNode;
  switch (kind) {
    case "strong":
      content = <span className="fw-semibold">{text}</span>;
      break;
    case "mono":
      content = <span className="font-monospace small">{text}</span>;
      break;
    case "date":
      content = value ? <span className="text-nowrap">{dateFmt.format(new Date(String(value)))}</span> : "—";
      break;
    case "datetime":
      content = value ? <span className="text-nowrap small">{dateTimeFmt.format(new Date(String(value)))}</span> : "—";
      break;
    case "quoteStatus":
      content = <QuoteBadge status={String(value)} />;
      break;
    case "messageStatus":
      content = <MessageBadge status={String(value)} />;
      break;
    case "published":
      content = value ? (
        <span className="badge rounded-pill text-bg-success">Publié</span>
      ) : (
        <span className="badge rounded-pill text-bg-light border">Brouillon</span>
      );
      break;
    case "bool":
      content = value ? "Oui" : "Non";
      break;
    default:
      content = text;
  }
  const subText = sub && row[sub] ? <div className="small text-body-secondary text-truncate">{String(row[sub])}</div> : null;
  const body = (
    <>
      {content}
      {subText}
    </>
  );
  return href && row.id ? (
    <Link href={`${href}${row.id}`} className="text-reset text-decoration-none d-block">
      {body}
    </Link>
  ) : (
    body
  );
}

export default function DataGridImpl({ rows, columns, order, pageLength = 25, extraSlots }: DataGridProps) {
  const slots = Object.fromEntries(
    columns.map((c, i) => [
      i,
      (data: unknown, row: Row) => <>{extraSlots?.[c.key] ? extraSlots[c.key](row) : cell(c.kind, data, row, c.href, c.sub)}</>,
    ]),
  );
  return (
    <DataTable
      data={rows}
      columns={columns.map((c) => ({
        data: c.key,
        title: c.title,
        orderable: c.sortable !== false,
        className: c.className,
        width: c.width,
        responsivePriority: c.priority,
        defaultContent: "",
      }))}
      slots={slots}
      className="table table-hover align-middle w-100"
      options={{
        responsive: true,
        pageLength,
        lengthMenu: [10, 25, 50, 100],
        order: order ?? [],
        language,
        autoWidth: false,
        layout: { topStart: "pageLength", topEnd: "search", bottomStart: "info", bottomEnd: "paging" },
      }}
    />
  );
}
