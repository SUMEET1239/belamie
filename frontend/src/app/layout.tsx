import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "Bealme | Everyday Comfort, Beautifully Designed",
    template: "%s | Bealme",
  },
  description:
    "Discover thoughtfully designed women's bras, panties, lingerie, sleepwear and everyday essentials at Bealme.",
  applicationName: "Bealme",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <div className="min-h-screen">
          <Navbar />
          <main>{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
