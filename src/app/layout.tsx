import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppProvider } from "@/components/AppProvider";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import MobileHeader from "@/components/MobileHeader";
import BottomNav from "@/components/BottomNav";
import ReportModal from "@/components/ReportModal";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Paani Alert – Karachi Water & Rain Tracker",
  description:
    "Community-powered tracker for water supply, shortages, pipeline leakages, and rain waterlogging across Karachi.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground font-sans flex flex-col">
        <AppProvider>
          <AuthProvider>
          <Navbar />
          <MobileHeader />
          <main className="w-full max-w-7xl mx-auto px-4 py-6 pb-24 md:pb-8 flex-1">
            {children}
          </main>
          <BottomNav />
          <ReportModal />
                  </AuthProvider>
        </AppProvider>
      </body>
    </html>
  );
}
