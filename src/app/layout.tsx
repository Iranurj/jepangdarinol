import type { Metadata } from "next";
import "./globals.css";
import { site } from "@/config/site";

// Edge runtime: syarat deploy Cloudflare Pages (next-on-pages);
// aplikasi tidak memakai API khusus Node sehingga aman di edge maupun Node.
export const runtime = "edge";

export const metadata: Metadata = {
  title: `${site.name} — Belajar Bahasa Jepang dari Nol sampai Siap Kerja ke Jepang`,
  description: site.description,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
