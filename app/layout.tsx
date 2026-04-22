import "./globals.css";
import { ReactNode } from "react";

export const metadata = {
  title: "TwinMind Live Suggestions",
  description: "Real-time meeting copilot",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}