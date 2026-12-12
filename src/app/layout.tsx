import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata: Metadata = {
  title: "Amit Kumar | E-commerce Marketing Manager, Growth Strategist & AI Automation",
  description:
    "Turning Marketing Data into Business Growth. Explore Amit Kumar's portfolio across Shopify, Amazon, Flipkart, Performance Marketing, Case Studies, and AI Marketing Automation.",
  keywords: [
    "Amit Kumar",
    "E-commerce Marketing Manager",
    "Performance Marketing",
    "Amazon PPC",
    "Flipkart Ads",
    "Shopify Growth",
    "AI Marketing Automation",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="font-sans antialiased min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] selection:bg-blue-500/30">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
