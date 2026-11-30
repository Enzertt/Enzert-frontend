"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export default function BrownMenu({
  label,
  value,
  options,
  onChange,
  variant = "pill",
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  variant?: "pill" | "field";
}) {
  const [open, setOpen] = useState(false);
  const [upward, setUpward] = useState(false);
  const [maxHeight, setMaxHeight] = useState(256);
  const rootRef = useRef<HTMLDivElement>(null);

  function toggle() {
    if (!open && rootRef.current) {
      const rect = rootRef.current.getBoundingClientRect();
      const below = window.innerHeight - rect.bottom - 96;
      const above = rect.top - 12;
      const openUp = below < 180 && above > below;
      setUpward(openUp);
      setMaxHeight(Math.max(120, Math.min(256, (openUp ? above : below) - 8)));
    }
    setOpen((current) => !current);
  }

  useEffect(() => {
    function close(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const trigger =
    variant === "field"
      ? "mt-3 w-full px-4 py-3"
      : "px-3 py-1";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={toggle}
        className={`flex items-center justify-between gap-2 border border-[#d7b5a0]/25 bg-[#120e0c] text-left text-sm normal-case tracking-normal text-[#ead4c8] ${trigger}`}
      >
        <span className="truncate">{value}</span>
        <ChevronDown size={14} className="shrink-0 text-[#c98f72]" />
      </button>
      {open && (
        <ul
          style={{ maxHeight }}
          className={`absolute right-0 z-30 w-full min-w-44 overflow-y-auto border border-[#d7b5a0]/25 bg-[#120e0c] py-1 ${
            upward ? "bottom-full mb-2" : "mt-2"
          }`}
        >
          {options.map((option) => (
            <li key={option}>
              <button
                type="button"
                onClick={() => {
                  onChange(option);
                  setOpen(false);
                }}
                className={`block w-full px-3 py-2 text-left text-sm ${
                  option === value
                    ? "bg-[#70402d] text-[#ead4c8]"
                    : "text-[#c9a993] hover:bg-[#241812] hover:text-[#ead4c8]"
                }`}
              >
                {option}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
