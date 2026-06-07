import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { CookieConsentRoot } from "./components/cookie-consent/CookieConsentRoot";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rivara — The Operating System for Modern Schools",
  description:
    "Rivara unifies administration, teachers, and parents into one powerful school management ecosystem. Attendance, transport, communication — all in one platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.variable} font-sans antialiased`}>
        <CookieConsentRoot>{children}</CookieConsentRoot>
      </body>
    </html>
  );
}
