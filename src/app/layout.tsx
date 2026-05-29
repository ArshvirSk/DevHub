import { Toaster } from "@/components/ui/sonner";
import { TRPCProvider } from "@/lib/trpc";
import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DevHub - Solo Developer Command Center",
  description: "Your clients, projects, and income—finally organized",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body className={`${inter.variable} font-sans antialiased`}>
          <TRPCProvider>
            {children}
            <Toaster position="bottom-right" />
          </TRPCProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
