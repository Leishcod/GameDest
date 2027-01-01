import type { Metadata } from "next";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DestLanes — Juego de Cartas Táctico 5×2",
  description:
    "DestLanes: juego de cartas táctico por turnos en tablero 5×2 con Volcán, Lago Curativo y Conjuración en Umbral de 10 HP.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`dark ${outfit.variable} ${plusJakarta.variable}`}
    >
      <body className="relative min-h-screen bg-[#07070e] font-sans text-slate-100 antialiased selection:bg-[#6c5ce7]/45 selection:text-white">
        {/* Atmósfera cósmica inspirada en Los Tralaleritos */}
        <div className="bg-cosmic-noise" aria-hidden="true" />
        <div
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
          aria-hidden="true"
        >
          <div className="aurora-orb -top-36 left-[6%] h-[520px] w-[520px] bg-[#6c5ce7]/25" />
          <div className="aurora-orb aurora-orb-delayed top-[25%] -right-28 h-[460px] w-[460px] bg-[#c084fc]/18" />
          <div className="aurora-orb -bottom-40 left-[22%] h-[500px] w-[500px] bg-[#38bdf8]/14" />
          <div className="aurora-orb aurora-orb-delayed top-[58%] left-[4%] h-[340px] w-[340px] bg-pink-500/12" />
        </div>

        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
