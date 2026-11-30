"use client";

import type { ReactNode } from "react";

/** Submit button that asks for confirmation first (destructive actions). */
export function ConfirmSubmit({ message, children, className }: { message: string; children: ReactNode; className?: string }) {
  return (
    <button
      type="submit"
      className={className ?? "btn btn-outline-danger btn-sm"}
      onClick={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
