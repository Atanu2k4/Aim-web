import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { landingBrand } from "@/lib/landingTranslations";

export const metadata: Metadata = {
  title: landingBrand.fullName,
  description: "Explore AIM by Harit Vikas: live soil and environmental readings, field trends, device health, and GPS location on your Saaya dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
