import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "datatables.net-bs5/css/dataTables.bootstrap5.css";
import "datatables.net-responsive-bs5/css/responsive.bootstrap5.css";
import "./admin.scss";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Administration", template: "%s · Back-office ARCHI-DESIGN" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#143127" };

/** Back-office root layout (separate from the public site: Bootstrap never leaks into it). */
export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="fr" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
