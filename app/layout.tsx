import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  metadataBase: new URL("https://motorsesse.com"),
  title: "EsseMotors",
  description: "Premium Araç Galerisi | Güveniniz, Yolumuz.",
  openGraph: {
    title: "EsseMotors",
    description: "Premium Araç Galerisi | Güveniniz, Yolumuz.",
    url: "https://motorsesse.com",
    siteName: "EsseMotors",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "EsseMotors Auto Gallery",
      },
    ],
    locale: "tr_TR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "EsseMotors",
    description: "Premium Araç Galerisi | Güveniniz, Yolumuz.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/og-image.png",
    shortcut: "/og-image.png",
    apple: "/og-image.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
