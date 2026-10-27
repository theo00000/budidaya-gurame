import type { Metadata } from "next";
import "./globals.css";
import AppShell from "../components/layout/AppShell";
import DbProvider from "../components/providers/DbProvider";

export const metadata: Metadata = {
  title: "Gurame · Ruang Budidaya",
  description: "Pengatur kolam budidaya ikan gurame",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>
        <DbProvider>
          <AppShell>{children}</AppShell>
        </DbProvider>
      </body>
    </html>
  );
}
