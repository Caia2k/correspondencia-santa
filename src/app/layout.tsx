import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "La Correspondencia de Santa | Buzón Postal del Polo Norte",
  description:
    "Escribe tu carta a Santa Claus y recibe una postal navideña directa desde el Polo Norte.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${fraunces.variable} ${plusJakarta.variable}`}
    >
      <body className="min-h-screen north-pole-bg text-[#493B32] font-sans antialiased selection:bg-[#A63840]/20 selection:text-[#173D32]">
        {children}
      </body>
    </html>
  );
}
