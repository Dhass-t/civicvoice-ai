import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource/noto-sans-tamil/tamil-400.css";
import "@fontsource/noto-sans-tamil/tamil-600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "CivicVoice AI",
  description: "Prepare a civic complaint in Tamil or English.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
