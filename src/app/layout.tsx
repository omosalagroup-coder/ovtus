import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
  title: "Ovtus | Fast Nigerian Bill Payments",
  description: "A premium Nigerian fintech platform for wallet funding, bills, airtime, data, eSIM, and admin operations.",
  icons: {
    icon: "/ovtus-logo.jpg",
    apple: "/ovtus-logo.jpg"
  },
  openGraph: {
    title: "Ovtus",
    description: "Fast, secure and reliable Nigerian bill payments.",
    images: ["/ovtus-logo.jpg"]
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
