import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/i18n";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "South Atlantic Cyclone Monitor",
  description:
    "Interactive visualization of extratropical cyclone tracks in the Southwestern Atlantic Ocean (1 January 1979 to 7 January 2021).",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full bg-white text-gray-900 antialiased`}>
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
