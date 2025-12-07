// ==================================================
// LAYOUT PRINCIPAL - SGB BCC KISANGANI
// ==================================================

import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { Inter } from "next/font/google";
import ReactQueryProvider from "@/providers/react-query-provider";
import { ThemeProvider } from "@/providers/theme-provider";
import "./globals.css";

// Configuration des polices optimisées
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  preload: true,
});

export const metadata: Metadata = {
  title: {
    default: "SIGB - Banque Centrale du Congo",
    template: "%s | SIGB BCC Kisangani",
  },
  description:
    "Système Intégré de Gestion de Bibliothèque - Direction Provinciale de Kisangani - Banque Centrale du Congo",
  keywords: [
    "bibliothèque",
    "BCC",
    "Kisangani",
    "gestion documentaire",
    "catalogage",
    "prêt",
    "acquisitions",
  ],
  authors: [{ name: "Banque Centrale du Congo - Direction Kisangani" }],
  creator: "Direction des Systèmes d'Information - BCC",
  publisher: "Banque Centrale du Congo",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://sgb.bcc.cd"),
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/images/logo_bcc.png", sizes: "16x16", type: "image/png" },
      { url: "/images/logo_bcc.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/images/logo_bcc.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/manifest.json", // Pour PWA
  openGraph: {
    type: "website",
    locale: "fr_CD",
    url: "https://sgb.bcc.cd",
    title: "SIGB - Banque Centrale du Congo",
    description:
      "Système Intégré de Gestion de Bibliothèque - Direction Provinciale de Kisangani",
    siteName: "SIGB BCC Kisangani",
    images: [
      {
        url: "/images/logo_bcc.png",
        width: 1200,
        height: 630,
        alt: "SIGB Banque Centrale du Congo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SIGB - Banque Centrale du Congo",
    description: "Système Intégré de Gestion de Bibliothèque",
    images: ["/images/logo_bcc.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1a1a" },
  ],
  colorScheme: "light dark",
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="fr" className={inter.variable} suppressHydrationWarning>
      <head>
        {/* Ajout du logo dans l'onglet du navigateur */}
        <link
          rel="icon"
          type="image/png"
          href="/images/logo_bcc.png"
        />
        <link
          rel="apple-touch-icon"
          href="/images/logo_bcc.png"
        />
      </head>
      <body
        className={`
          ${inter.className} 
          antialiased 
          font-sans 
          min-h-screen 
          bg-background 
          text-foreground
          selection:bg-primary selection:text-primary-foreground
        `}
        suppressHydrationWarning
      >
        <ReactQueryProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            {children}
            <Toaster
              position="top-right"
              duration={4000}
              expand={true}
              closeButton={true}
              theme="system"
              richColors={true}
              visibleToasts={5}
              toastOptions={{
                classNames: {
                  toast:
                    "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
                  description: "group-[.toast]:text-muted-foreground",
                  actionButton:
                    "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
                  cancelButton:
                    "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
                },
              }}
            />
          </ThemeProvider>
        </ReactQueryProvider>
      </body>
    </html>
  );
}