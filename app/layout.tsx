import "./globals.css";
import { Inter } from "next/font/google";
import type { Metadata } from "next";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "RSL Calculator",
  description: "Quickly estimate and share RSL scenarios."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="app-shell">
          <header className="app-header">
            <div className="brand">
              <div className="dot" />
              <span>RSL Calculator</span>
            </div>
            <a className="deploy-link" href="https://vercel.com/import" target="_blank" rel="noreferrer">
              Deploy to Vercel
            </a>
          </header>
          <main>{children}</main>
          <footer className="app-footer">
            <span>Built for Vercel-ready deploys.</span>
          </footer>
        </div>
      </body>
    </html>
  );
}
