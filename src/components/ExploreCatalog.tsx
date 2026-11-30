"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Play, Search } from "lucide-react";
import { usePlayer } from "@/components/PlayerProvider";
import { Album } from "@/types/album";
import { Story } from "@/types/archive";
import { searchAlbums } from "@/lib/api";

export default function ExploreCatalog({
  albums,
  stories,
  initialQuery = "",
}: {
  albums: Album[];
  stories: Story[];
  initialQuery?: string;
}) {
  const router = useRouter();
  const { playAlbum } = usePlayer();
  const [query, setQuery] = useState(initialQuery);
  const [genre, setGenre] = useState("All");
  const [results, setResults] = useState<Album[] | null>(null);
  const [error, setError] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const genres = useMemo(() => {
    const names = new Set(
      albums.map((album) => album.genre).filter((value): value is string => Boolean(value)),
    );
    return ["All", ...names];
  }, [albums]);

  const visibleAlbums = (results ?? albums).filter((album) =>
    genre === "All" ? true : album.genre === genre,
  );

  const visibleStories = stories.filter((story) => {
    const needle = query.trim().toLowerCase();
    if (!needle) return true;
    return [story.title, story.artistOrigin, story.historicalContext, story.region, story.era]
      .filter(Boolean)
      .some((value) => value!.toLowerCase().includes(needle));
  });

  useEffect(() => {
    const trimmed = initialQuery.trim();
    setQuery(trimmed);
    if (!trimmed) {
      setResults(null);
      setError("");
      setIsSearching(false);
      return;
    }

    let cancelled = false;
    setIsSearching(true);
    setError("");
    searchAlbums(trimmed)
      .then((found) => {
        if (!cancelled) setResults(found);
      })
      .catch((searchError) => {
        if (!cancelled) {
          setError(searchError instanceof Error ? searchError.message : "Search failed");
        }
      })
      .finally(() => {
        if (!cancelled) setIsSearching(false);
      });

    return () => {
      cancelled = true;
    };
  }, [initialQuery]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    router.replace(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : "/explore");
  }

  return (
    <main className="px-4 pb-8 pt-6 text-[#ead4c8] md:px-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-bold text-[#ead4c8]">Explore</h1>
        <p className="mt-1 max-w-2xl text-sm text-[#c9a993]">
          Search records by title, artist, genre, region, era, or instrument.
        </p>

        <form onSubmit={handleSearch} className="mt-6 flex gap-2">
          <div className="flex min-w-0 flex-1 items-center rounded-full border border-[#d7b5a0]/25 bg-[#120e0c] px-3 text-[#c98f72]">
            <Search size={15} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Title, artist, region, era, or instrument"
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-[#ead4c8] outline-none placeholder:text-[#72594d]"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="rounded-full bg-[#542512] px-4 py-2 text-[10px] uppercase tracking-[0.16em] text-[#D4C3BC] disabled:opacity-50"
          >
            {isSearching ? "Searching..." : "Search"}
          </button>
        </form>
        {error && <p className="mt-3 text-sm text-[#efb19d]">{error}</p>}

        <div className="sticky top-14 z-10 -mx-4 mt-4 flex gap-2 overflow-x-auto bg-[#0c0908]/95 px-4 py-2 backdrop-blur md:-mx-8 md:px-8">
          {genres.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setGenre(name)}
              className={`shrink-0 rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.14em] ${
                genre === name
                  ? "border-[#d7b5a0] bg-[#70402d] text-[#ead4c8]"
                  : "border-[#6f402c] text-[#d09f8a]"
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        <section className="mt-6">
          <h2 className="text-xl font-bold text-[#ead4c8]">Records</h2>
          {visibleAlbums.length === 0 ? (
            <p className="mt-4 border border-[#d7b5a0]/20 bg-[#211d1b] p-6 text-sm text-[#b98d7a]">
              No records match this view.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
              {visibleAlbums.map((album) => (
                <article key={album._id} className="group min-w-0">
                  <div className="relative">
                    <Link href={`/archive/${album._id}`}>
                      <img
                        src={album.coverImage}
                        alt={album.title}
                        className="aspect-square w-full rounded-md object-cover"
                      />
                    </Link>
                    <button
                      type="button"
                      aria-label={`Play ${album.title}`}
                      onClick={() =>
                        playAlbum(
                          {
                            _id: album._id,
                            title: album.title,
                            artist: album.artist,
                            coverImage: album.coverImage,
                            tracks: album.tracks ?? [],
                          },
                          0,
                        )
                      }
                      className="play-btn absolute bottom-2 right-2 z-10 h-12 w-12 opacity-0 group-hover:opacity-100 max-md:opacity-100"
                    >
                      <Play className="play-icon" size={22} fill="currentColor" />
                    </button>
                  </div>
                  <Link href={`/archive/${album._id}`} className="mt-2 block min-w-0">
                    <h3 className="truncate font-serif text-sm text-[#D4C3BC]">{album.title}</h3>
                    <p className="truncate text-xs text-[#c99b86]">
                      {album.artist}
                      {album.year ? ` · ${album.year}` : ""}
                    </p>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold text-[#ead4c8]">Oral histories</h2>
          {visibleStories.length === 0 ? (
            <p className="mt-3 text-sm text-[#c9a993]">No oral histories have been published yet.</p>
          ) : (
            <ul className="mt-2 divide-y divide-[#d7b5a0]/15">
              {visibleStories.map((story) => (
                <li key={story._id}>
                  <Link
                    href={`/stories/${story._id}`}
                    className="block rounded-md py-3 hover:bg-[#241812]"
                  >
                    <span className="block text-sm font-medium text-[#ead4c8]">{story.title}</span>
                    <span className="block text-xs text-[#c9a993]">{story.artistOrigin}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
