import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/unbounded";
import "./globals.css";
import "./native.css";
export const viewport = {
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
  themeColor: "#07060F",
};
import Providers from "./providers";

export const metadata: Metadata = {
  title: "Perkly — offers on your terms",
  description:
    "Choose the brands you hear from. Get rewarded for the offers you choose.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
