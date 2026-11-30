"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Dropdown from "react-bootstrap/Dropdown";
import Modal from "react-bootstrap/Modal";
import Offcanvas from "react-bootstrap/Offcanvas";
import {
  Bell,
  CalendarRange,
  CornerDownLeft,
  ExternalLink,
  FileText,
  GraduationCap,
  Images,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Menu,
  Monitor,
  Moon,
  Newspaper,
  Package,
  Plus,
  Quote,
  ScrollText,
  Search,
  Settings2,
  ShoppingCart,
  Sun,
  UserRoundCheck,
  Users,
} from "lucide-react";
import type { NavIcon, NavItem } from "./nav";

const icons: Record<NavIcon, typeof LayoutDashboard> = {
  dashboard: LayoutDashboard,
  devis: FileText,
  messages: Inbox,
  produits: Package,
  commandes: ShoppingCart,
  formations: GraduationCap,
  sessions: CalendarRange,
  inscriptions: UserRoundCheck,
  realisations: Images,
  actualites: Newspaper,
  temoignages: Quote,
  utilisateurs: Users,
  journal: ScrollText,
  parametres: Settings2,
};

export type ShellUser = { name: string; initials: string; role: string; email: string };

// ------------------------------------------------------------------ theme
type Theme = "light" | "dark" | "system";
const THEME_KEY = "ad_theme";
const themeListeners = new Set<() => void>();
function readTheme(): Theme {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === "light" || t === "dark" ? t : "system";
  } catch {
    return "system";
  }
}
function applyTheme(t: Theme) {
  try {
    if (t === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, t);
  } catch {
    /* ignore */
  }
  const resolved = t === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : t;
  document.documentElement.setAttribute("data-bs-theme", resolved);
  themeListeners.forEach((l) => l());
}
function useTheme() {
  return useSyncExternalStore(
    (cb) => {
      themeListeners.add(cb);
      return () => themeListeners.delete(cb);
    },
    readTheme,
    () => "system" as Theme,
  );
}

export function ThemeToggle() {
  const theme = useTheme();
  const Icon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;
  return (
    <Dropdown align="end">
      <Dropdown.Toggle as="button" className="ad-icon-btn" aria-label="Apparence">
        <Icon size={18} />
      </Dropdown.Toggle>
      <Dropdown.Menu>
        <Dropdown.Header>Apparence</Dropdown.Header>
        {(
          [
            ["light", "Clair", Sun],
            ["dark", "Sombre", Moon],
            ["system", "Système", Monitor],
          ] as const
        ).map(([value, label, I]) => (
          <Dropdown.Item key={value} as="button" active={theme === value} onClick={() => applyTheme(value)} className="d-flex align-items-center gap-2">
            <I size={15} /> {label}
          </Dropdown.Item>
        ))}
      </Dropdown.Menu>
    </Dropdown>
  );
}

// ------------------------------------------------------------------ brand + nav
function Brand() {
  return (
    <Link href="/admin" className="ad-brand">
      <span className="ad-brand-mark">
        <svg viewBox="0 0 40 40" width="20" height="20" fill="none" aria-hidden>
          <path d="M10 36V20a10 10 0 0 1 20 0v16" stroke="currentColor" strokeWidth="3.2" />
          <circle cx="20" cy="20" r="3" fill="#E3A23B" />
        </svg>
      </span>
      <span className="lh-sm">
        ARCHI-DESIGN
        <small>Back-office</small>
      </span>
    </Link>
  );
}

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

function NavList({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  const sections = [...new Set(items.map((i) => i.section))];
  return (
    <nav aria-label="Administration" className="ad-nav">
      {sections.map((section) => (
        <div key={section}>
          <div className="ad-section">{section}</div>
          <ul className="nav flex-column gap-0">
            {items
              .filter((i) => i.section === section)
              .map((i) => {
                const Icon = icons[i.icon];
                const active = isActive(pathname, i.href);
                return (
                  <li key={i.href} className="nav-item">
                    <Link href={i.href} className={`nav-link ${active ? "active" : ""}`} aria-current={active ? "page" : undefined} onClick={onNavigate}>
                      <Icon size={17} strokeWidth={1.9} aria-hidden />
                      <span className="flex-grow-1">{i.label}</span>
                      {i.badge ? (
                        <span className="ad-count">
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

function UserMenu({ user, signOut, drop = "up" }: { user: ShellUser; signOut: ReactNode; drop?: "up" | "down" }) {
  return (
    <Dropdown drop={drop} align={drop === "down" ? "end" : undefined}>
      <Dropdown.Toggle as="button" className={drop === "down" ? "ad-icon-btn p-0" : "ad-user"} aria-label="Mon compte">
        <span className="ad-avatar">{user.initials}</span>
        {drop === "up" ? (
          <span className="min-w-0 overflow-hidden lh-sm" style={{ minWidth: 0 }}>
            <span className="d-block fw-semibold text-truncate small">{user.name}</span>
            <span className="d-block text-truncate text-muted-2" style={{ fontSize: ".72rem" }}>
              {user.role}
            </span>
          </span>
        ) : null}
      </Dropdown.Toggle>
      <Dropdown.Menu style={{ minWidth: "15rem" }}>
        <div className="px-3 py-2">
          <div className="fw-semibold small text-truncate">{user.name}</div>
          <div className="text-muted-2 text-truncate" style={{ fontSize: ".78rem" }}>
            {user.email}
          </div>
        </div>
        <Dropdown.Divider />
        <Dropdown.Item as={Link} href="/admin/compte" className="d-flex align-items-center gap-2">
          <KeyRound size={15} /> Mon compte
        </Dropdown.Item>
        <Dropdown.Item as={Link} href="/" target="_blank" className="d-flex align-items-center gap-2">
          <ExternalLink size={15} /> Voir le site
        </Dropdown.Item>
        <Dropdown.Divider />
        {signOut}
      </Dropdown.Menu>
    </Dropdown>
  );
}

// ------------------------------------------------------------------ command palette
type PaletteEntry = { href: string; label: string; group: string; icon: typeof LayoutDashboard };

function CommandPalette({ show, onHide, entries }: { show: boolean; onHide: () => void; entries: PaletteEntry[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const results = useMemo(() => {
    const q = fold(query.trim());
    return q ? entries.filter((e) => fold(`${e.label} ${e.group}`).includes(q)) : entries;
  }, [entries, query]);
  const go = (e: PaletteEntry | undefined) => {
    if (!e) return;
    onHide();
    if (e.href.startsWith("http") || e.href === "/") window.open(e.href, "_blank");
    else router.push(e.href);
  };
  const groups = [...new Set(results.map((r) => r.group))];
  let flat = -1;

  return (
    <Modal
      show={show}
      onHide={onHide}
      className="ad-palette"
      onExited={() => {
        setQuery("");
        setIndex(0);
      }}
      aria-label="Recherche rapide"
    >
      <input
        autoFocus
        className="form-control ad-palette-input"
        placeholder="Aller à… ou rechercher une action"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setIndex(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setIndex((i) => Math.min(i + 1, results.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setIndex((i) => Math.max(i - 1, 0));
          } else if (e.key === "Enter") {
            e.preventDefault();
            go(results[index]);
          }
        }}
        role="combobox"
        aria-expanded="true"
        aria-controls="ad-palette-list"
        aria-activedescendant={results[index] ? `pal-${index}` : undefined}
      />
      <div className="ad-palette-list" id="ad-palette-list" role="listbox" ref={listRef}>
        {results.length ? (
          groups.map((g) => (
            <div key={g} role="group" aria-label={g}>
              <div className="group">{g}</div>
              {results
                .filter((r) => r.group === g)
                .map((r) => {
                  flat += 1;
                  const i = flat;
                  const Icon = r.icon;
                  return (
                    <button
                      key={r.href + r.label}
                      id={`pal-${i}`}
                      type="button"
                      role="option"
                      aria-selected={i === index}
                      onMouseMove={() => setIndex(i)}
                      onClick={() => go(r)}
                      ref={(el) => {
                        if (el && i === index) el.scrollIntoView({ block: "nearest" });
                      }}
                    >
                      <Icon size={16} />
                      <span className="flex-grow-1">{r.label}</span>
                      {i === index ? <CornerDownLeft size={14} /> : null}
                    </button>
                  );
                })}
            </div>
          ))
        ) : (
          <p className="text-center text-muted-2 small py-4 mb-0">Aucun résultat pour « {query} »</p>
        )}
      </div>
      <div className="d-flex gap-3 px-3 py-2 border-top small text-muted-2">
        <span>
          <kbd className="ad-kbd">↑</kbd> <kbd className="ad-kbd">↓</kbd> naviguer
        </span>
        <span>
          <kbd className="ad-kbd">Entrée</kbd> ouvrir
        </span>
        <span>
          <kbd className="ad-kbd">Échap</kbd> fermer
        </span>
      </div>
    </Modal>
  );
}

// ------------------------------------------------------------------ notifications
export type Notice = { href: string; label: string; count: number };

function Notifications({ notices }: { notices: Notice[] }) {
  const total = notices.reduce((n, x) => n + x.count, 0);
  return (
    <Dropdown align="end">
      <Dropdown.Toggle as="button" className="ad-icon-btn" aria-label={total ? `${total} éléments à traiter` : "Notifications"}>
        <Bell size={18} />
        {total ? <span className="ad-dot" /> : null}
      </Dropdown.Toggle>
      <Dropdown.Menu style={{ minWidth: "17rem" }}>
        <Dropdown.Header>À traiter</Dropdown.Header>
        {notices.filter((n) => n.count).length ? (
          notices
            .filter((n) => n.count)
            .map((n) => (
              <Dropdown.Item key={n.href} as={Link} href={n.href} className="d-flex align-items-center justify-content-between gap-3">
                {n.label}
                <span className="ad-count" style={{ fontSize: ".7rem", fontWeight: 700, padding: ".1rem .45rem", borderRadius: 99, background: "#e3a23b", color: "#1b2420" }}>
                  {n.count}
                </span>
              </Dropdown.Item>
            ))
        ) : (
          <div className="px-3 py-3 small text-muted-2">Tout est à jour. 🎉</div>
        )}
      </Dropdown.Menu>
    </Dropdown>
  );
}

// ------------------------------------------------------------------ frame
export function ShellFrame({
  items,
  actions,
  notices,
  user,
  localMode,
  signOut,
  children,
}: {
  items: NavItem[];
  actions: { href: string; label: string }[];
  notices: Notice[];
  user: ShellUser;
  localMode: boolean;
  signOut: ReactNode;
  children: ReactNode;
}) {
  const [palette, setPalette] = useState(false);
  const [mobile, setMobile] = useState(false);
  const entries = useMemo<PaletteEntry[]>(
    () => [
      ...items.map((i) => ({ href: i.href, label: i.label, group: i.section, icon: icons[i.icon] })),
      ...actions.map((a) => ({ href: a.href, label: a.label, group: "Actions rapides", icon: Plus })),
      { href: "/", label: "Ouvrir le site public", group: "Actions rapides", icon: ExternalLink },
    ],
    [items, actions],
  );
  const openPalette = useCallback(() => setPalette(true), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const searchButton = (
    <button type="button" className="ad-search-btn" onClick={openPalette}>
      <Search size={15} />
      <span className="flex-grow-1 text-start">Rechercher…</span>
      <kbd className="ad-kbd">Ctrl K</kbd>
    </button>
  );

  const sidebarBody = (onNavigate?: () => void) => (
    <>
      <div className="mt-3 mb-1 px-1">{searchButton}</div>
      <div className="flex-grow-1">
        <NavList items={items} onNavigate={onNavigate} />
      </div>
    </>
  );

  return (
    <div className="ad-shell">
      <aside className="ad-sidebar d-none d-lg-flex">
        <Brand />
        {sidebarBody()}
        <div className="mt-2 pt-2 border-top">
          <UserMenu user={user} signOut={signOut} />
        </div>
      </aside>

      <Offcanvas show={mobile} onHide={() => setMobile(false)} className="ad-sidebar border-0" style={{ width: "17rem" }}>
        <Offcanvas.Header closeButton>
          <Offcanvas.Title as="div">
            <Brand />
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="d-flex flex-column pt-0">{sidebarBody(() => setMobile(false))}</Offcanvas.Body>
      </Offcanvas>

      <div className="ad-content">
        <header className="ad-topbar d-flex align-items-center gap-2 px-3 px-lg-4">
          <button type="button" className="ad-icon-btn d-lg-none" onClick={() => setMobile(true)} aria-label="Ouvrir le menu">
            <Menu size={19} />
          </button>
          <span className="d-lg-none fw-bold small">ARCHI-DESIGN</span>
          <div className="flex-grow-1" />
          {localMode ? (
            <span className="ad-local d-none d-sm-inline-flex me-1" title="Base PostgreSQL embarquée (développement)">
              <span style={{ width: 7, height: 7, borderRadius: 9, background: "#e3a23b" }} /> Mode local
            </span>
          ) : null}
          <button type="button" className="ad-icon-btn d-lg-none" onClick={openPalette} aria-label="Rechercher">
            <Search size={18} />
          </button>
          <Link href="/" target="_blank" className="btn btn-sm btn-ghost d-none d-md-inline-flex align-items-center gap-2 me-1">
            <ExternalLink size={14} /> Voir le site
          </Link>
          <ThemeToggle />
          <Notifications notices={notices} />
          <div className="d-lg-none">
            <UserMenu user={user} signOut={signOut} drop="down" />
          </div>
        </header>
        <main id="contenu" className="ad-main">
          {children}
        </main>
      </div>
      <CommandPalette show={palette} onHide={() => setPalette(false)} entries={entries} />
    </div>
  );
}
