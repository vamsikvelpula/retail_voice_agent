import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ResearchOS - AI Research Engine",
  description: "Next-gen AI research platform. Plan, search, scrape, verify and synthesize reports dynamically.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="animated-bg text-white min-h-screen">
        {children}
      </body>
    </html>
  );
}
