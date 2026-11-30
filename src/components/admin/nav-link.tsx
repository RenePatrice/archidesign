"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function AdminNavLink({ href, exact, children }: { href: string; exact?: boolean; children: ReactNode }) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 whitespace-nowrap px-3 py-2.5 text-sm font-semibold transition-colors",
        active ? "bg-ivoire/10 text-ivoire" : "text-ivoire/65 hover:bg-ivoire/5 hover:text-ivoire",
      )}
    >
      {children}
    </Link>
  );
}
