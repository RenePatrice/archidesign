import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { site } from "@/content/site";
import { Header } from "@/components/layout/header";
import { Footer, WhatsAppFloat } from "@/components/layout/footer";
import { CartDrawer } from "@/components/shop/cart-ui";
import "../globals.css";

const display = Fraunces({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT"],
  variable: "--font-fraunces",
  display: "swap",
});

const text = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — Architecture, BTP, design et arts graphiques`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    locale: "fr_GN",
    siteName: site.name,
    title: site.name,
    description: site.positioning,
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#faf7f2",
  colorScheme: "light",
};

/** Public site root layout (the back-office has its own, with Bootstrap). */
export default function SiteRootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" data-scroll-behavior="smooth" className={`${display.variable} ${text.variable} antialiased`}>
      <body className="min-h-dvh">
        <Header />
        <main id="contenu" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
        <WhatsAppFloat />
        <CartDrawer />
      </body>
    </html>
  );
}
