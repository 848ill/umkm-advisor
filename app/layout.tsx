import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Instrument_Serif } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", weight: ["400", "500", "600", "700"] });
const instrument = Instrument_Serif({ subsets: ["latin"], variable: "--font-instrument", weight: ["400"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "Cuan AI — Penasihat Keuangan UMKM",
  description: "AI-powered financial advisor untuk UMKM Indonesia. Hitung pajak, analisis cashflow, dan dapatkan advice keuangan gratis.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${plusJakartaSans.variable} ${instrument.variable}`}>
      <body className="font-sans bg-[#0a0a0a] text-[#f0f0f0] antialiased">{children}</body>
    </html>
  );
}
