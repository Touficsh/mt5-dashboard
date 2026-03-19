import type { Metadata } from "next";
import { Sidebar } from "@/components/sidebar";
import "./globals.css";

export const metadata: Metadata = {
  title: "MT5 Dashboard — Broker P/L Analytics",
  description: "Broker P/L Dashboard for MT5 Client Deals and Coverage Tracking",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">
        <div className="lg:flex min-h-screen">
          <Sidebar />
          <main className="flex-1 bg-slate-50 min-h-screen">
            <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
