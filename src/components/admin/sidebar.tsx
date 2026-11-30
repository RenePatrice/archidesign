"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import Offcanvas from "react-bootstrap/Offcanvas";
import {
  ExternalLink,
  FileText,
  Images,
  Inbox,
  LayoutDashboard,
  Menu,
  Newspaper,
  Quote,
  ScrollText,
  Users,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: keyof typeof icons; badge?: number; section: string };

const icons = {
  dashboard: LayoutDashboard,
  devis: FileText,
  messages: Inbox,
  realisations: Images,
  actualites: Newspaper,
  temoignages: Quote,
  utilisateurs: Users,
  journal: ScrollText,
};

function Brand() {
  return (
    <Link href="/admin" className="ad-brand d-flex align-items-center gap-2">
      <svg viewBox="0 0 40 40" width="34" height="34" fill="none" aria-hidden>
        <rect x="1.5" y="1.5" width="37" height="37" rx="8" stroke="currentColor" strokeWidth="2" />
        <path d="M11 38.5V21a9 9 0 0 1 18 0v17.5" stroke="currentColor" strokeWidth="2" />
        <circle cx="20" cy="21" r="2.2" fill="#E3A23B" />
      </svg>
      <span className="lh-1">
        ARCHI-DESIGN
        <span className="d-block fw-normal opacity-75" style={{ fontSize: ".72rem", letterSpacing: ".18em" }}>
          BACK-OFFICE
        </span>
      </span>
    </Link>
  );
}

function NavList({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  const sections = [...new Set(items.map((i) => i.section))];
  return (
    <nav aria-label="Administration">
      {sections.map((section) => (
        <div key={section} className="mb-3">
          <div className="ad-section px-3 mb-2">{section}</div>
          <ul className="nav flex-column gap-1 px-2">
            {items
              .filter((i) => i.section === section)
              .map((i) => {
                const Icon = icons[i.icon];
                const active = i.href === "/admin" ? pathname === "/admin" : pathname === i.href || pathname.startsWith(`${i.href}/`);
                return (
                  <li key={i.href} className="nav-item">
                    <Link href={i.href} className={`nav-link ${active ? "active" : ""}`} aria-current={active ? "page" : undefined} onClick={onNavigate}>
                      <Icon size={18} aria-hidden />
                      <span className="flex-grow-1">{i.label}</span>
                      {i.badge ? (
                        <span className="badge rounded-pill text-bg-warning">
                          {i.badge}
                          <span className="visually-hidden"> en attente</span>
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Desktop sidebar + mobile offcanvas with the same navigation. */
export function Sidebar({ items, footer }: { items: NavItem[]; footer: ReactNode }) {
  return (
    <aside className="ad-sidebar d-none d-lg-flex flex-column flex-shrink-0 py-4">
      <div className="px-4 mb-4">
        <Brand />
      </div>
      <div className="flex-grow-1">
        <NavList items={items} />
      </div>
      <div className="px-3">
        <Link href="/" target="_blank" className="nav-link small">
          <ExternalLink size={16} aria-hidden /> Voir le site
        </Link>
        {footer}
      </div>
    </aside>
  );
}

export function MobileNav({ items }: { items: NavItem[] }) {
  const [show, setShow] = useState(false);
  return (
    <>
      <button type="button" className="btn btn-outline-secondary btn-sm d-lg-none" onClick={() => setShow(true)} aria-label="Ouvrir le menu">
        <Menu size={18} />
      </button>
      <Offcanvas show={show} onHide={() => setShow(false)} className="ad-sidebar border-0" style={{ width: "17rem" }}>
        <Offcanvas.Header closeButton closeVariant="white">
          <Offcanvas.Title as="div">
            <Brand />
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="px-0">
          <NavList items={items} onNavigate={() => setShow(false)} />
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
}
