import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SOPH AI — The New Era of Marketing",
  description: "SOPH AI is building a new way to connect people with the services and businesses that can help them.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
