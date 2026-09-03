"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";

export default function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);

  function closeMenu() {
    setIsOpen(false);
  }

  return (
    <div className="relative md:hidden">
      <button
        type="button"
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="text-[#d5ae9e] transition hover:text-[#efc0aa]"
      >
        {isOpen ? <X size={22} /> : <Menu size={22} />}
      </button>
      {isOpen && (
        <nav className="absolute right-0 top-10 z-50 flex w-48 flex-col border border-[#d7b5a0]/25 bg-[#211d1b] p-2 text-left shadow-xl">
          <Link
            href="/"
            onClick={closeMenu}
            className="px-4 py-3 text-sm hover:bg-[#3a180b]"
          >
            Home
          </Link>
          <Link
            href="/archive"
            onClick={closeMenu}
            className="px-4 py-3 text-sm hover:bg-[#3a180b]"
          >
            Archive
          </Link>
          <Link
            href="/contribute"
            onClick={closeMenu}
            className="px-4 py-3 text-sm hover:bg-[#3a180b]"
          >
            Contribute
          </Link>
          <Link
            href="/login"
            onClick={closeMenu}
            className="px-4 py-3 text-sm hover:bg-[#3a180b]"
          >
            Login
          </Link>
          <Link
            href="/signup"
            onClick={closeMenu}
            className="px-4 py-3 text-sm hover:bg-[#3a180b]"
          >
            Sign up
          </Link>
        </nav>
      )}
    </div>
  );
}
