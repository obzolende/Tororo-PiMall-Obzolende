import type React from "react";
import type { Metadata } from "next";

import "./globals.css";
import { AppWrapper } from "@/components/app-wrapper";
import Script from "next/script";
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

  <Script
    src="https://sdk.minepi.com/pi-sdk.js"
    strategy="beforeInteractive"
  />

  <AppWrapper>
    {children}
  </AppWrapper>

</body>
    </html>
  );
}