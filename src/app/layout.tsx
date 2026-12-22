import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "NutriBovino · Formulación de Dietas y Alimentación",
  description:
    "Plataforma SaaS de formulación de dietas de precisión, balance nutricional NRC y optimización económica para bovinos de carne y leche.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#F5F6F2] text-[#17201B] font-sans selection:bg-[#1B5E3C]/15 selection:text-[#12422A]">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
