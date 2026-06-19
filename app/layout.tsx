import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";

export const metadata: Metadata = {
  title: "TERRA·SHIFT — Climate Migration Intelligence",
  description:
    "Operational planning platform for climate migration. Models displacement, projects flows, optimizes infrastructure investment under 1.5°C / 2°C / 4°C scenarios.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <Nav />
        {children}
      </body>
    </html>
  );
}
