import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NZXT Order Tracker",
  description: "Track your NZXT order in real time.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* Nav */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
            <span className="font-black text-xl text-gray-900 tracking-tight">NZXT</span>
            <span className="text-gray-300 text-xl font-light">/</span>
            <span className="text-sm font-semibold text-gray-500">Order Tracker</span>
          </div>
        </header>

        <main className="min-h-screen">
          {children}
        </main>

        <footer className="border-t border-gray-200 mt-16 py-8 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} NZXT. All rights reserved.
        </footer>
      </body>
    </html>
  );
}
