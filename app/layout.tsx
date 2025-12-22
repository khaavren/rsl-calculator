import "./globals.css";
import { Inter } from "next/font/google";
import LenisProvider from "../src/components/LenisProvider";
import type { Metadata } from "next";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "RSL Calculator",
  description: "Supersonic speed calculator for Raid Shadow Legends champions—figure out cut-in speeds versus opponents."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <LenisProvider>
          <div className="app-shell">
            <header className="app-header">
              <div className="brand">
                <div className="dot" />
                <span>RSL Calculator</span>
              </div>
              <nav className="main-menu">
                <a href="#calc">Supersonic Calc</a>
              </nav>
            </header>
            <main id="calc">{children}</main>
          </div>
        </LenisProvider>
      </body>
    </html>
  );
}
