import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Análise FDS",
    template: "%s | Análise FDS",
  },
  description:
    "Análise documental de FDS baseada na ABNT NBR 14725:2023.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
