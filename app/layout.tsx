import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { SwRegister } from "@/components/sw-register";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-nunito",
});

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-fredoka",
});

export const metadata: Metadata = {
  title: {
    default: "HomeBase",
    template: "%s · HomeBase",
  },
  description:
    "A calm place for parents who teach. Plan the week, keep a Texas homeschool record, and stay close as a family.",
  applicationName: "HomeBase",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "HomeBase", statusBarStyle: "default" },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0C7C37",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${nunito.variable} ${fredoka.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <div className="no-print border-b border-[#e6d3a1] bg-[#fff4d6] px-4 py-2 text-center text-sm text-[#1c2b22]">
          Prototype · sample family and sample lessons · not a school, and not a state record.{" "}
          <a className="font-semibold underline underline-offset-2" href="/privacy">
            Privacy
          </a>
        </div>
        <SwRegister />
        {children}
      </body>
    </html>
  );
}
