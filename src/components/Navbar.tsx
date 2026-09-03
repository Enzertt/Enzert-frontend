"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import MobileMenu from "@/components/MobileMenu";

export default function Navbar() {
  const [username, setUsername] = useState<string | null>(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const storedUser = localStorage.getItem("user");

      if (storedUser) {
        const user = JSON.parse(storedUser) as { username?: string };
        setUsername(user.username ?? null);
      }
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUsername(null);
  }

  return (
    <nav
      className="fixed top-0 left-0 w-full z-50 flex items-center justify-between px-6 py-4
      bg-black/20 backdrop-blur-md border-b border-white/10 text-[#D4C3BC]"
    >
      {/* Logo */}
      <Link href="/" className="flex items-center">
        <img src="/logo.png" alt="Enzert Logo" className="h-14 w-14" />
      </Link>

      {/* Links */}
      <div className="hidden gap-6 text-sm md:flex">
        <Link href="/">Home</Link>
        <Link href="/archive">Archive</Link>
        <Link href="/contribute">Contribute</Link>
        {username ? (
          <button type="button" onClick={handleLogout}>
            Logout
          </button>
        ) : (
          <Link href="/login">Login</Link>
        )}
      </div>
      <div className="md:hidden">
        <MobileMenu />
      </div>
    </nav>
  );
}
