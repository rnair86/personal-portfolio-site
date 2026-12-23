import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Rohit Nair — Software Engineer",
  description:
    "Software engineer specializing in scalable backend services, cloud infrastructure, AWS, and payment processing. Based in Floral Park, New York.",
  openGraph: {
    title: "Rohit Nair — Software Engineer",
    description:
      "Cloud infrastructure, payments, and mission-critical backends. Open to senior software engineering roles.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#fcf9f8",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
