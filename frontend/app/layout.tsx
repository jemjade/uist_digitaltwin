import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TwinRepair MVP",
  description: "Scoping and gating human repairs for AI-generated digital twin explanations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
