import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#070a13",
};

export const metadata: Metadata = {
  title: "Full House - Card Game League Standings & Analytics",
  description: "Track card game nights with friends. Premier League standings, head-to-head records, form guides, and player trophies.",
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path fill='%23f59e0b' d='M12 2C9 6.5 4 10 4 14.5C4 17.5 6.4 19.5 9 19.5C10.4 19.5 11.4 18.8 12 17.8C12.6 18.8 13.6 19.5 15 19.5C17.6 19.5 20 17.5 20 14.5C20 10 15 6.5 12 2ZM10.6 17.2L9 22H15L13.4 17.2Z'/></svg>",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakartaSans.variable} dark`} suppressHydrationWarning>
      <body className="min-h-screen antialiased font-sans flex flex-col selection:bg-blue-600/30 selection:text-blue-200">
        {children}
      </body>
    </html>
  );
}
