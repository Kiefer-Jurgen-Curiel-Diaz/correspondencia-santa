import type { Metadata } from "next";
import { Caveat, Lora, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-handwriting",
  display: "swap",
});

export const metadata: Metadata = {
  title: "La Correspondencia de Santa | Buzón del Polo Norte",
  description:
    "Escribe tu carta para Santa Claus y recibe una postal navideña desde el Polo Norte.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${plusJakarta.variable} ${lora.variable} ${caveat.variable}`}
    >
      <body className="min-h-screen font-sans antialiased bg-[radial-gradient(circle_at_top,_#fffaf0_0%,_#fbf6ec_55%,_#f3e9d6_100%)] text-christmas-ink selection:bg-christmas-goldSoft selection:text-christmas-ink">
        {children}
      </body>
    </html>
  );
}
