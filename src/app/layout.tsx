import { Analytics } from "@vercel/analytics/react"
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

// Load Inter font for non-Apple devices
const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Portfolio",
  description: "Interactive portfolio with an AI digital twin that answers questions about me",
  keywords: [
    "Portfolio", 
    "AI", 
    "Interactive", 
    "Digital Twin",
  ],
  authors: [
    {
      name: "Héricles Emanuel",
      url: "https://hericl.es",
    },
  ],
  creator: "Héricles",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://hericl.es",
    title: "Héricles Emanuel",
    description: "AI Engineer, creator and musician.",
    siteName: "Héricles Emanuel",
  },
  twitter: {
    card: "summary_large_image",
    title: "Héricles Emanuel",
    description: "AI Engineer, creator and musician.",
    creator: "@0xHericles",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <link rel="icon" href="/favicon.svg" sizes="any" />
      </head>
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased",
          inter.variable,
        )}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
        >
          <main className="flex min-h-screen flex-col">
            {children}
          </main>
          <Toaster />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}