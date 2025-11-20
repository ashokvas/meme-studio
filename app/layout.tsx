import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { InstantDBProvider } from "@/components/instantdb-provider";
import { Navigation } from "@/components/navigation";

const inter = Inter({ 
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Meme Studio - Professional Meme Creator",
  description: "Create stunning memes with custom text overlays, templates, and more",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="font-sans" suppressHydrationWarning>
        <InstantDBProvider>
          <Navigation />
          {children}
        </InstantDBProvider>
      </body>
    </html>
  );
}

