import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppLayout } from "@/components/AppLayout";

export const metadata: Metadata = {
  title: "Nepal Prime Properties - Internal Operations",
  description: "Internal operations web app for Nepal Prime Properties team",
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#F97316",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full bg-white antialiased">
      <body className="min-h-full flex flex-col font-sans bg-white text-gray-900 selection:bg-orange-100 selection:text-orange-900">
        <AppLayout>{children}</AppLayout>
      </body>
    </html>
  );
}
