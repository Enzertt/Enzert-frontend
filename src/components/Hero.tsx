"use client";

import { useEffect, useRef, useState } from "react";

import Link from "next/link";

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setIsAuthenticated(Boolean(localStorage.getItem("token")));
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const update = (visible: boolean) => {
      setAnimate(visible && document.visibilityState === "visible");
    };
    const observer = new IntersectionObserver(
      ([entry]) => update(entry.isIntersecting),
      { threshold: 0.2 },
    );
    observer.observe(section);
    const onVisibility = () => update(section.getBoundingClientRect().top < window.innerHeight);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative h-dvh overflow-hidden bg-[#110D0C]">
      {/* Overlay */}
      <div className="absolute inset-0 bg-[#110D0C]/75" />

      {/* Instruments Background */}
      <div className="absolute inset-0">
        <img
          src="/instruments/krarf.png"
          alt=""
          className={`absolute w-80 opacity-25 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ${animate ? "zoom-pulse" : ""}`}
        />

        <img
          src="/instruments/kebero.png"
          alt=""
          className={`absolute w-56 opacity-20 left-[20%] top-[25%] -rotate-12 ${animate ? "zoom-pulse" : ""}`}
        />

        <img
          src="/instruments/masenqo.png"
          alt=""
          className={`absolute w-48 opacity-20 right-[25%] top-[20%] rotate-12 ${animate ? "zoom-pulse" : ""}`}
        />

        <img
          src="/instruments/masenqo2.png"
          alt=""
          className={`absolute w-40 opacity-50 left-[40%] bottom-[0%] -rotate-45 ${animate ? "zoom-pulse" : ""}`}
        />

        <img
          src="/instruments/guitar.png"
          alt=""
          className={`absolute w-52 opacity-20 right-[15%] bottom-[20%] rotate-12 ${animate ? "zoom-pulse" : ""}`}
        />

        <img
          src="/instruments/saxaphone.png"
          alt=""
          className={`absolute w-36 opacity-45 left-[60%] top-[42%] ${animate ? "zoom-pulse" : ""}`}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center text-center px-6">
        <h1 className="text-[#D4C3BC] text-6xl  font-medium tracking-[0.2em]">
          እንዝርት
        </h1>

        <p className="mt-4 text-[#D4C3BC]/70 max-w-xl text-lg md:text-xl">
          Discover Ethiopian Amharic music, artists, albums, and timeless
          cultural sounds in one place.
        </p>

        <div className="mt-8 flex gap-4">
          {!isAuthenticated && (
            <Link
              href="/signup"
              className="px-6 py-3 bg-[#46291B] text-[#110D0C] rounded-full font-medium hover:scale-105 transition"
            >
              Get Started
            </Link>
          )}

          <Link
            href="/archive"
            className="px-6 py-3 border border-white/30 text-[#D4C3BC] rounded-full backdrop-blur-sm hover:bg-[#46291B]/30 transition"
          >
            Explore Music
          </Link>
        </div>
      </div>
    </section>
  );
}
