import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JobTrail — Job Application Tracker",
  description: "Track your job applications from applied to offer.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
