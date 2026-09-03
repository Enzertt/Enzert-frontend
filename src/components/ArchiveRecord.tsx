"use client";

import Link from "next/link";
import { Album } from "@/types/album";
import { Play } from "lucide-react";
import MobileMenu from "@/components/MobileMenu";

export default function ArchiveRecord({ album }: { album: Album }) {
  return (
    <main className="min-h-screen bg-[#161311] pb-24 text-[#ead4c8]">
      <header className="flex items-center justify-between border-b border-[#d7b5a0]/20 px-6 py-4">
        <Link href="/" aria-label="Enzert home" className="block">
          <img
            src="/logo.png"
            alt="Enzert"
            className="h-12 w-12 object-contain"
          />
        </Link>
        <MobileMenu />
      </header>

      <div className="mx-auto max-w-5xl px-5 py-8 sm:px-10">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1fr] lg:items-center">
          <div className="border border-[#d7b5a0]/25 bg-[#30150b] p-3 shadow-2xl">
            <img
              src={album.coverImage}
              alt={album.title}
              className="aspect-square w-full object-cover opacity-85"
            />
          </div>
          <div>
            <p className="mb-4 inline-block border border-[#e7c1ad]/40 px-2 py-1 text-[9px] uppercase tracking-[0.18em]">
              {album.genre || "Archive release"}
            </p>
            <h1 className="max-w-xl font-serif text-5xl uppercase leading-[0.9] sm:text-7xl">
              {album.title}
            </h1>
            <p className="mt-4 font-serif text-lg italic text-[#d09f8a]">
              {album.artist}
              {album.year ? ` / ${album.year}` : ""}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={`/albums/${album._id}`}
                className="inline-flex items-center gap-2 bg-[#efc0aa] px-6 py-3 text-xs font-semibold uppercase tracking-wide text-[#35170b] transition hover:bg-[#f5d3c1]"
              >
                <Play size={15} fill="currentColor" />
                Listen now
              </Link>
              <a
                href="#tracklist"
                className="border border-[#d7b5a0]/40 px-6 py-3 text-xs uppercase tracking-wide"
              >
                Archive
              </a>
            </div>
          </div>
        </div>

        <section
          id="tracklist"
          className="mt-16 border border-[#d7b5a0]/20 bg-[#211d1b] p-5 sm:p-8"
        >
          <div className="flex items-center justify-between border-b border-[#d7b5a0]/30 pb-3">
            <h2 className="font-serif text-3xl text-[#efc0aa]">
              Tracklist Ledger
            </h2>
            <span className="text-[9px] uppercase tracking-[0.2em] text-[#9d7666]">
              {album.tracks?.length || 0} tracks
            </span>
          </div>
          <div className="divide-y divide-[#d7b5a0]/20">
            {album.tracks?.map((track, index) => (
              <Link
                href={`/albums/${album._id}`}
                key={track._id || track.title}
                className="group flex items-center gap-4 py-4 transition-colors hover:bg-[#3a180b]/60"
              >
                <span className="w-7 text-[10px] text-[#9d7666]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="flex-1 font-serif text-lg">{track.title}</span>
                <span className="text-xs text-[#b98d7a]">
                  {track.duration || "--:--"}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d7b5a0]/30 text-[#efc0aa] transition group-hover:border-[#efc0aa] group-hover:bg-[#efc0aa] group-hover:text-[#35170b]">
                  <Play size={14} fill="currentColor" />
                </span>
              </Link>
            ))}
          </div>
          {(!album.tracks || album.tracks.length === 0) && (
            <p className="py-5 text-sm text-[#b98d7a]">
              No tracks have been added to this record yet.
            </p>
          )}
        </section>

        <section className="mt-8 border border-[#d7b5a0]/20 bg-[#3a180b] p-6 sm:p-8">
          <h2 className="font-serif text-2xl text-[#efc0aa]">
            Curator&apos;s Notes
          </h2>
          <p className="mt-5 max-w-2xl font-serif text-sm leading-relaxed text-[#e0c0b0]">
            {album.description ||
              "This record is part of the Enzert digital collection. Listen to the preserved tracks and explore the work of the artist."}
          </p>
          <p className="mt-6 border-t border-[#d7b5a0]/30 pt-4 font-serif text-xs italic text-[#c99b86]">
            Preserved in the Enzert archive
          </p>
        </section>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-20 grid grid-cols-4 border-t border-[#d7b5a0]/20 bg-[#171311]/95 py-3 text-center text-[9px] uppercase tracking-[0.1em] text-[#c99b86] backdrop-blur md:hidden">
        <Link href="/">
          ⌂<span className="mt-1 block">Home</span>
        </Link>
        <Link href="#tracklist">
          ♧<span className="mt-1 block">Stories</span>
        </Link>
        <Link href="/archive" className="text-[#efc0aa]">
          ▣<span className="mt-1 block">Archive</span>
        </Link>
        <Link href={`/albums/${album._id}`} className="text-[#efc0aa]">
          <Play size={17} className="mx-auto" fill="currentColor" />
          <span className="mt-1 block">Playing</span>
        </Link>
      </nav>
    </main>
  );
}
