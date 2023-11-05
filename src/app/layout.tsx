import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Space_Grotesk } from "next/font/google";
import Providers from "@/providers/Providers";
import Footer from "@/components/Footer";

const space_grotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-space-grotesk",
});
export const metadata: Metadata = {
  title: "Saravana Raja | Full Stack Developer | Music Producer",
  description: "Web Developer",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${space_grotesk.className} min-h-screen flex flex-col mx-auto max-w-3xl px-4 sm:px-6 xl:px-0`}>
        <Providers>
          {/* <Navbar /> */}
          {children}
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
