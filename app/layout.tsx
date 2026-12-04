import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import PwaRegister from "@/components/PwaRegister";

export const metadata: Metadata = {
  title: "Secret Passion",
  description: "Shop Secret Passion online. Order on WhatsApp.",
  appleWebApp: { capable: true, title: "Secret Passion", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#f68b1e",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <CartProvider>{children}</CartProvider>
        <PwaRegister />
      </body>
    </html>
  );
}
