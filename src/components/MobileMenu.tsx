"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { markLoggedOut } from "@/lib/session";

type StoredUser = {
  username?: string;
  role?: "user" | "admin";
};

export default function MobileMenu() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<StoredUser | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    setUser(storedUser ? (JSON.parse(storedUser) as StoredUser) : null);
  }, [pathname, isOpen]);

  function closeMenu() {
    setIsOpen(false);
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    markLoggedOut();
    window.location.href = "/";
  }

  return (
    <div className="relative md:hidden">
      <button
        type="button"
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="text-[#d5ae9e] transition hover:text-[#D4C3BC]"
      >
        {isOpen ? <X size={22} /> : <Menu size={22} />}
      </button>
      {isOpen && (
        <nav className="absolute right-0 top-10 z-50 flex w-48 flex-col border border-[#d7b5a0]/25 bg-[#211d1b] p-2 text-left shadow-xl">
          <Link href="/" onClick={closeMenu} className="px-4 py-3 text-sm hover:bg-[#3a180b]">
            Home
          </Link>
          <Link href="/explore" onClick={closeMenu} className="px-4 py-3 text-sm hover:bg-[#3a180b]">
            Explore
          </Link>
          <Link href="/archive" onClick={closeMenu} className="px-4 py-3 text-sm hover:bg-[#3a180b]">
            Archive
          </Link>
          <Link href="/contribute" onClick={closeMenu} className="px-4 py-3 text-sm hover:bg-[#3a180b]">
            Contribute
          </Link>
          {user?.role === "admin" && (
            <>
              <Link href="/admin/contributions" onClick={closeMenu} className="px-4 py-3 text-sm hover:bg-[#3a180b]">
                Review
              </Link>
              <Link href="/admin/albums/new" onClick={closeMenu} className="px-4 py-3 text-sm hover:bg-[#3a180b]">
                New album
              </Link>
            </>
          )}
          {user ? (
            <button type="button" onClick={handleLogout} className="px-4 py-3 text-left text-sm hover:bg-[#3a180b]">
              Logout{user.username ? ` (${user.username})` : ""}
            </button>
          ) : (
            <>
              <Link href="/login" onClick={closeMenu} className="px-4 py-3 text-sm hover:bg-[#3a180b]">
                Login
              </Link>
              <Link href="/signup" onClick={closeMenu} className="px-4 py-3 text-sm hover:bg-[#3a180b]">
                Sign up
              </Link>
            </>
          )}
        </nav>
      )}
    </div>
  );
}
