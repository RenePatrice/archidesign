"use client";

import type { ReactNode } from "react";

export function ConfirmSubmit({ message, children, className }: { message: string; children: ReactNode; className?: string }) {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
      className={className ?? "text-sm font-semibold text-terracotta-deep underline underline-offset-4 hover:text-terracotta"}
    >
      {children}
    </button>
  );
}
