"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import MobileMenu from "@/components/MobileMenu";
import { markLoggedIn, markLoggedOut } from "@/lib/session";

type StoredUser = {
  username?: string;
  role?: "user" | "admin";
};

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<StoredUser | null>(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const storedUser = localStorage.getItem("user");
      setUser(storedUser ? (JSON.parse(storedUser) as StoredUser) : null);
      if (
        localStorage.getItem("token") &&
        !document.cookie.includes("enzert_logged_in=1")
      ) {
        markLoggedIn();
        router.refresh();
      }
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [pathname, router]);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    markLoggedOut();
    window.location.href = "/";
  }

  const bare =
    pathname.startsWith("/albums/") ||
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";

  if (bare) return null;

  return (
    <nav
      className="fixed top-0 left-0 w-full z-50 flex items-center justify-between px-6 py-4
      bg-black/20 backdrop-blur-md border-b border-white/10 text-[#D4C3BC]"
    >
      <Link href="/" className="flex items-center">
        <img src="/logo.png" alt="Enzert Logo" className="h-14 w-14" />
      </Link>

      <div className="hidden gap-5 text-sm md:flex">
        <Link href="/">Home</Link>
        <Link href="/explore">Explore</Link>
        <Link href="/archive">Archive</Link>
        <Link href="/contribute">Contribute</Link>
        {user?.role === "admin" && (
          <>
            <Link href="/admin/contributions">Review</Link>
            <Link href="/admin/albums/new">New album</Link>
          </>
        )}
        {user ? (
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
