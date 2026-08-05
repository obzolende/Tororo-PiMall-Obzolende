import type React from "react";
import type { Metadata } from "next";

import "./globals.css";
import { AppWrapper } from "@/components/app-wrapper";

export const metadata: Metadata = {
  title: "Tororo PiMall Obzolende",
  description: "Pi Network Marketplace",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppWrapper>
          {children}
        </AppWrapper>
      </body>
    </html>
  );
}