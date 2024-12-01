import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";
import Providers from "@/providers/Providers";
import Header from "@/components/Header";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Footer } from "@/components/Footer";

const space_grotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-space-grotesk",
});

export const metadata: Metadata = {
  title: "Saravana Raja | Polite Human",
  description: "Software Engineer, Music Producer, and Part-time Blogger",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${space_grotesk.className} relative min-h-screen`}>
        <Providers>
          <div className="mx-auto max-w-3xl px-4 sm:px-6 xl:px-0">
            <Header />
            <main className="pt-[72px] pb-[60px] min-h-[calc(100vh-132px)] py-5">
              {children}
            </main>
            <Footer />
          </div>
        </Providers>
      </body>
      <GoogleAnalytics gaId="G-LPGE07NR9Y" />
    </html>
  );
}
