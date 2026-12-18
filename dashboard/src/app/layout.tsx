import "./globals.css"; // first: declares the cascade-layer order

import type { Metadata } from "next";
import { Providers } from "@/providers";

export const metadata: Metadata = {
  title: "Track Dashboard",
  description: "Track admin dashboard",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
