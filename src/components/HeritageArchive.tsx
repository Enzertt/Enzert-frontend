"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Album } from "@/types/album";
import { getRecentAlbums } from "@/lib/api";

type HeritageArchiveProps = {
  albums: Album[];
};

export default function HeritageArchive({ albums }: HeritageArchiveProps) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [recentAlbums, setRecentAlbums] = useState<Album[]>([]);
  const featuredAlbum = albums.find((album) => album.featured) ?? albums[0];

  useEffect(() => {
    void getRecentAlbums().then(setRecentAlbums);
  }, []);

  function handleSubscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (email.trim()) setSubscribed(true);
  }

  return (
    <section
      id="archive"
      className="archive-page border-t border-[#d7b5a0]/15 bg-[#161311] text-[#ead4c8]"
    >
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12">
        <div className="mb-10 flex items-end justify-between border-b border-[#d7b5a0]/20 pb-4">
          <div>
            <p className="mb-2 text-[10px] uppercase tracking-[0.3em] text-[#c98f72]">
              The listening room
            </p>
            <h2 className="font-serif text-4xl italic leading-none sm:text-5xl">
              Recently Played
              <br />
              Records
            </h2>
          </div>
          <Link
            href="/archive"
            className="hidden text-right text-[10px] uppercase tracking-[0.18em] text-[#e7c1ad] sm:block"
          >
            View
            <br />
            Ledger <span className="ml-2 text-lg">-&gt;</span>
          </Link>
        </div>

        <div
          id="records"
          className="divide-y divide-[#d7b5a0]/15 border-y border-[#d7b5a0]/20"
        >
          {recentAlbums.map((album, index) => (
            <Link
              href={`/archive/${album._id}`}
              key={album._id}
              className="flex items-center gap-5 py-5 transition-colors hover:bg-[#3a180b]/60"
            >
              <span className="font-serif text-4xl text-[#5a3122]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="flex-1">
                <h3 className="font-serif text-xl leading-none">
                  {album.title}
                </h3>
                <p className="mt-2 text-[9px] uppercase tracking-[0.14em] text-[#ab806d]">
                  {album.artist}
                  {album.year ? ` / ${album.year}` : ""}
                </p>
              </div>
              <span className="text-[#c98f72]">↗</span>
            </Link>
          ))}
        </div>

        {featuredAlbum && (
          <article
            id="featured"
            className="mt-20 overflow-hidden border border-[#d7b5a0]/20 bg-[#3a180b]"
          >
            <div className="grid lg:grid-cols-[1fr_0.9fr]">
              <div className="p-7 sm:p-12">
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#d79f83]">
                  Featured from the archive
                </p>
                <h2 className="mt-4 max-w-lg font-serif text-5xl leading-[0.93] sm:text-6xl">
                  {featuredAlbum.title}
                </h2>
                <p className="mt-8 max-w-md font-serif text-xl italic text-[#e6c5b6]">
                  {featuredAlbum.artist}
                </p>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-[#d5ae9e]">
                  {featuredAlbum.description ||
                    "Explore this featured record from the Enzert collection."}
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href={`/archive/${featuredAlbum._id}`}
                    className="bg-[#efc0aa] px-4 py-2 text-[10px] font-semibold uppercase tracking-wide text-[#35170b]"
                  >
                    Explore collection
                  </Link>
                  <Link
                    href={`/archive/${featuredAlbum._id}`}
                    className="border border-[#efc0aa] px-4 py-2 text-[10px] uppercase tracking-wide text-[#efc0aa]"
                  >
                    View album
                  </Link>
                </div>
              </div>
              <div className="relative min-h-[340px] overflow-hidden bg-[#28110a] p-6 sm:p-10">
                <img
                  src={featuredAlbum.coverImage}
                  alt={featuredAlbum.title}
                  className="absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-2xl"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-[#170806]/30 via-transparent to-[#170806]/70" />
                <div className="relative flex h-full min-h-[292px] items-center justify-center">
                  <div className="relative w-full max-w-[270px]">
                    <div className="absolute -inset-3 border border-[#e7c1ad]/20" />
                    <img
                      src={featuredAlbum.coverImage}
                      alt={`${featuredAlbum.title} album cover`}
                      className="relative aspect-square w-full object-cover shadow-[0_24px_50px_rgba(0,0,0,0.55)]"
                    />
                    <p className="absolute bottom-0 left-0 right-0 bg-[#170806]/80 px-3 py-2 text-[9px] uppercase tracking-[0.18em] text-[#f0c9b5] backdrop-blur-sm">
                      Enzert archive / {featuredAlbum.year ?? "undated"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </article>
        )}

        <div className="mt-20 border border-[#d7b5a0]/20 bg-[#3a180b] p-7 sm:p-10">
          <p className="text-2xl text-[#efc0aa]">▧</p>
          <h2 className="mt-4 font-serif text-4xl leading-none">
            The Preservation
            <br />
            Journal
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#d5ae9e]">
            Join our circle of scholars. Receive monthly archival reports, newly
            restored audio fragments, and deep-dives into Ethiopian cultural
            history.
          </p>
          {subscribed ? (
            <p className="mt-6 border border-[#efc0aa] p-4 text-sm text-[#efc0aa]">
              Thank you. You&apos;re on the journal list.
            </p>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="mt-6 flex max-w-xl flex-col gap-2 sm:flex-row"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Researcher Email Address"
                className="min-w-0 flex-1 border border-[#d7b5a0]/30 bg-[#1b100d] px-4 py-3 text-sm text-[#ead4c8] outline-none placeholder:text-[#886655]"
              />
              <button
                type="submit"
                className="bg-[#70402d] px-5 py-3 text-[10px] uppercase tracking-[0.14em] text-[#efc0aa]"
              >
                Subscribe to ledger
              </button>
            </form>
          )}
        </div>
      </div>
      <nav className="sticky bottom-0 z-20 grid grid-cols-4 border-t border-[#d7b5a0]/20 bg-[#171311]/95 py-3 text-center text-[9px] uppercase tracking-[0.1em] text-[#c99b86] backdrop-blur md:hidden">
        <a href="#archive">
          ⌂<span className="mt-1 block">Home</span>
        </a>
        <a href="#featured">
          ♧<span className="mt-1 block">Stories</span>
        </a>
        <Link href="/archive" className="text-[#efc0aa]">
          ▣<span className="mt-1 block">Archive</span>
        </Link>
        <a
          href={recentAlbums[0] ? `/albums/${recentAlbums[0]._id}` : "#records"}
        >
          ▷<span className="mt-1 block">Playing</span>
        </a>
      </nav>
    </section>
  );
}
