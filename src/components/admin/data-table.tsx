"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

/** Serialisable column description: server pages describe columns, the client renders them. */
export type GridColumn = {
  key: string;
  title: string;
  kind?:
    | "text"
    | "strong"
    | "mono"
    | "date"
    | "day"
    | "datetime"
    | "quoteStatus"
    | "messageStatus"
    | "orderStatus"
    | "enrollmentStatus"
    | "sessionStatus"
    | "published"
    | "bool"
    | "gnf"
    | "stock"
    | "image";
  /** link prefix; the row id is appended (e.g. "/admin/devis/") */
  href?: string;
  /** secondary line taken from another key */
  sub?: string;
  className?: string;
  width?: string;
  sortable?: boolean;
  /** responsive priority (1 = always visible) */
  priority?: number;
};

export type DataGridProps = {
  rows: Record<string, unknown>[];
  columns: GridColumn[];
  order?: [number, "asc" | "desc"][];
  pageLength?: number;
  /** custom cell renderers — only usable from client components */
  extraSlots?: Record<string, (row: Record<string, unknown>) => ReactNode>;
};

function Skeleton({ columns }: { columns: GridColumn[] }) {
  return (
    <div className="placeholder-glow" aria-busy="true">
      <table className="table align-middle mb-0">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} className="text-eyebrow">
                {c.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[0, 1, 2, 3].map((i) => (
            <tr key={i}>
              {columns.map((c) => (
                <td key={c.key}>
                  <span className="placeholder col-8 rounded" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// DataTables needs the browser: load it on the client only, with a skeleton meanwhile.
const Impl = dynamic(() => import("./data-table-impl"), { ssr: false, loading: () => null });

export function DataGrid(props: DataGridProps) {
  return (
    <div className="position-relative">
      <Impl {...props} />
      <noscript>
        <Skeleton columns={props.columns} />
      </noscript>
    </div>
  );
}

export { Skeleton as DataGridSkeleton };
