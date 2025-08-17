import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import { Providers } from '@/components/providers'

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: 'swap',
  preload: true,
});

export const metadata: Metadata = {
  title: "LeanOn Hub - Smart HR & Talent Solutions",
  description: "Connect with top talent and find your dream job with LeanOn Hub's intelligent ATS platform",
  keywords: ["jobs", "careers", "hiring", "HR", "ATS", "talent"],
  authors: [{ name: "LeanOn Hub" }],
  creator: "LeanOn Hub",
  publisher: "LeanOn Hub",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://leanonhub.com",
    title: "LeanOn Hub - Smart HR & Talent Solutions",
    description: "Connect with top talent and find your dream job with LeanOn Hub's intelligent ATS platform",
    siteName: "LeanOn Hub",
  },
  twitter: {
    card: "summary_large_image",
    title: "LeanOn Hub - Smart HR & Talent Solutions",
    description: "Connect with top talent and find your dream job with LeanOn Hub's intelligent ATS platform",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${archivo.variable} font-archivo antialiased`}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}