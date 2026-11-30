import type { Metadata } from "next";
import { Suspense } from "react";
import { cookies } from "next/headers";
import "./globals.css";
import AppShell from "@/components/AppShell";
import { PlayerProvider } from "@/components/PlayerProvider";

export const metadata: Metadata = {
  title: "Enzert Music",
  description: "Your personal music experience",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const loggedIn = (await cookies()).get("enzert_logged_in")?.value === "1";

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#110D0C] text-white">
        <PlayerProvider>
          <Suspense fallback={<div className="min-h-screen bg-[#110D0C]" />}>
            <AppShell loggedIn={loggedIn}>{children}</AppShell>
          </Suspense>
        </PlayerProvider>
      </body>
    </html>
  );
}
