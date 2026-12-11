import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import { NavBar } from "@/components/NavBar";
import { DemoNotice } from "@/components/DemoNotice";
import { Footer } from "@/components/Footer";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "Segoe UI", "Roboto", "Arial", "sans-serif"],
});

export const metadata: Metadata = {
  title: {
    default: "ECOFI · Environment Al Dhafra",
    template: "%s · ECOFI",
  },
  description:
    "ECOFI turns environmental losses into investment opportunities: early detection of environmental risks in Al Dhafra, loss estimates, treatment solutions, investment-ready projects and impact tracking. Demo data.",
};

export const viewport: Viewport = {
  themeColor: "#0f2638",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <NavBar />
        <div className="print:hidden">
          <DemoNotice />
        </div>
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
