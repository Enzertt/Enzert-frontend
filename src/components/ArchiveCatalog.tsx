"use client";

import Link from "next/link";
import {
  BookOpen,
  FilePlus2,
  Home,
  Library,
  Music2,
  Search,
} from "lucide-react";
import { Album } from "@/types/album";
import MobileMenu from "@/components/MobileMenu";
import { searchAlbums } from "@/lib/api";
import { FormEvent, useState } from "react";

export default function ArchiveCatalog({ albums }: { albums: Album[] }) {
  const oralHistoryCount = 0;
  const catalogAlbums = albums;
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Album[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      setSearchResults(null);
      setSearchError("");
      return;
    }

    setIsSearching(true);
    setSearchError("");
    try {
      setSearchResults(await searchAlbums(trimmedQuery));
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : "Search failed");
    } finally {
      setIsSearching(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#161311] pb-24 text-[#ead4c8]">
      <header className="flex items-center justify-between border-b border-[#d7b5a0]/20 px-5 py-4 sm:px-8">
        <Link href="/" aria-label="Enzert home" className="block">
          <img
            src="/logo.png"
            alt="Enzert"
            className="h-12 w-12 object-contain"
          />
        </Link>
        <MobileMenu />
      </header>

      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <section className="text-center">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[#c98f72]">
            Private collection
          </p>
          <h1 className="mt-2 font-serif text-5xl leading-none text-[#b96945] sm:text-7xl">
            My Archive
          </h1>
          <div className="mt-4 flex justify-center gap-2 text-[10px] italic text-[#d09f8a]">
            <span className="rounded-full border border-[#6f402c] px-3 py-1">
              {albums.length} Records
            </span>
            <span className="rounded-full border border-[#6f402c] px-3 py-1">
              {oralHistoryCount} Oral Histories
            </span>
          </div>
          <p className="mt-3 font-serif text-xs italic text-[#b98d7a]">
            Active Archivist
          </p>
          <Link
            href="/contribute"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#542512] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#efc0aa] transition hover:bg-[#77381f]"
          >
            <FilePlus2 size={14} /> Contribute to the archive
          </Link>
        </section>

        <section id="music-archive" className="mt-16 scroll-mt-6">
          <div className="mb-6 flex items-end justify-between border-b border-[#d7b5a0]/20 pb-3">
            <h2 className="font-serif text-2xl text-[#efc0aa] sm:text-3xl">
              Music Archive
            </h2>
            <a
              href="#music-archive"
              className="text-[9px] uppercase tracking-[0.18em] text-[#9d7666] transition hover:text-[#efc0aa]"
            >
              View catalogue
            </a>
          </div>
          {(searchResults ?? catalogAlbums).length === 0 ? (
            <p className="border border-[#d7b5a0]/20 bg-[#211d1b] p-6 text-sm text-[#b98d7a]">
              {searchResults
                ? "No records match your search."
                : "No music records have been added yet."}
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              {(searchResults ?? catalogAlbums).map((album) => (
                <Link
                  href={`/archive/${album._id}`}
                  key={album._id}
                  className="group border border-[#d7b5a0]/20 bg-[#211d1b] p-2 transition hover:border-[#efc0aa]"
                >
                  <img
                    src={album.coverImage}
                    alt={album.title}
                    className="aspect-[4/5] w-full object-cover grayscale transition group-hover:grayscale-0"
                  />
                  <div className="p-3">
                    <h3 className="font-serif text-lg text-[#efc0aa]">
                      {album.title}
                    </h3>
                    <p className="mt-1 font-serif text-xs italic text-[#c99b86]">
                      {album.artist}
                      {album.year ? `, ${album.year}` : ""}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="mt-16">
          <div className="mb-6 flex items-end justify-between border-b border-[#d7b5a0]/20 pb-3">
            <h2 className="font-serif text-2xl text-[#efc0aa] sm:text-3xl">
              Oral Histories
            </h2>
            <span className="text-[9px] uppercase tracking-[0.18em] text-[#9d7666]">
              Transcribed folios
            </span>
          </div>
          <p className="border border-[#d7b5a0]/20 bg-[#3a180b] p-6 font-serif text-sm italic text-[#d5ae9e]">
            No oral histories have been published yet. Contributions from the
            community will appear here after curator review.
          </p>
        </section>

        <section className="mt-16 border border-[#d7b5a0]/20 bg-[#3a180b] p-6 sm:p-8">
          <h2 className="font-serif text-2xl text-[#efc0aa]">
            Notable Musicians
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#d5ae9e]">
            Musician profiles will be added as the collection is catalogued.
            Explore the artists attached to the music records above.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {albums.slice(0, 4).map((album) => (
              <Link
                href={`/archive/${album._id}`}
                key={album._id}
                className="border border-[#d7b5a0]/20 p-4 font-serif italic text-[#e6c5b6] transition hover:bg-[#542512]"
              >
                {album.artist}
                <span className="mt-1 block text-[9px] uppercase tracking-[0.16em] text-[#b98d7a]">
                  View related record
                </span>
              </Link>
            ))}
          </div>
        </section>

        <div className="mt-16 border border-[#d7b5a0]/20 bg-[#211d1b] p-6">
          <p className="font-serif text-lg italic text-[#e0c0b0]">
            Search the manuscripts by era, instrument, or the region of origin.
          </p>
          <form
            onSubmit={handleSearch}
            className="mt-5 flex flex-col gap-2 sm:flex-row"
          >
            <div className="flex flex-1 items-center border border-[#d7b5a0]/25 bg-[#120e0c] px-3 text-[#c98f72]">
              <Search size={15} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Title, artist, or genre"
                className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-[#ead4c8] outline-none placeholder:text-[#72594d]"
              />
            </div>
            <button
              type="submit"
              disabled={isSearching}
              className="bg-[#542512] px-5 py-3 text-[10px] uppercase tracking-[0.16em] text-[#efc0aa] disabled:opacity-50"
            >
              {isSearching ? "Searching..." : "Query archive"}
            </button>
          </form>
          {searchError && (
            <p className="mt-3 text-sm text-[#efb19d]">{searchError}</p>
          )}
        </div>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-20 grid grid-cols-4 border-t border-[#d7b5a0]/20 bg-[#171311]/95 py-3 text-center text-[9px] uppercase tracking-[0.1em] text-[#c99b86] backdrop-blur md:hidden">
        <Link href="/">
          <Home size={17} className="mx-auto" />
          <span className="mt-1 block">Home</span>
        </Link>
        <Link href="/#featured">
          <BookOpen size={17} className="mx-auto" />
          <span className="mt-1 block">Stories</span>
        </Link>
        <Link href="/archive" className="text-[#efc0aa]">
          <Library size={17} className="mx-auto" />
          <span className="mt-1 block">Archive</span>
        </Link>
        <Link href={albums[0] ? `/albums/${albums[0]._id}` : "/archive"}>
          <Music2 size={17} className="mx-auto" />
          <span className="mt-1 block">Playing</span>
        </Link>
      </nav>
    </main>
  );
}
