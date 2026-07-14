import type { Metadata } from "next";
import "./globals.css";
import ClientLayout from "./client-layout";
import LayoutWrapper from "./layout-wrapper";

export const metadata: Metadata = {
  title: "PlyStory Sales Indent Management System (PSIMS)",
  description: "Enterprise Sales Indent & Order Management Platform",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/logo.png" />
      </head>
      <body>
        <ClientLayout>
          <LayoutWrapper>{children}</LayoutWrapper>
        </ClientLayout>
      </body>
    </html>
  );
}
