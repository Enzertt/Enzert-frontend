"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Play, Search } from "lucide-react";
import { usePlayer } from "@/components/PlayerProvider";
import { Album } from "@/types/album";
import { ArtistSummary, Story } from "@/types/archive";
import { searchAlbums } from "@/lib/api";

const views = [
  { id: "records", label: "Records" },
  { id: "histories", label: "Oral histories" },
  { id: "musicians", label: "Musicians" },
] as const;

type View = (typeof views)[number]["id"];

export default function ArchiveCatalog({
  albums,
  stories,
  artists,
  initialQuery = "",
}: {
  albums: Album[];
  stories: Story[];
  artists: ArtistSummary[];
  initialQuery?: string;
}) {
  const router = useRouter();
  const { playAlbum } = usePlayer();
  const [view, setView] = useState<View>("records");
  const [query, setQuery] = useState(initialQuery);
  const [genre, setGenre] = useState("All");
  const [searchResults, setSearchResults] = useState<Album[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  const genres = useMemo(() => {
    const names = new Set(
      albums.map((album) => album.genre).filter((value): value is string => Boolean(value)),
    );
    return ["All", ...names];
  }, [albums]);

  const visibleAlbums = (searchResults ?? albums).filter((album) =>
    genre === "All" ? true : album.genre === genre,
  );
  const needle = query.trim().toLowerCase();
  const visibleStories = stories.filter((story) => {
    if (!needle) return true;
    return [story.title, story.artistOrigin, story.region, story.era]
      .filter(Boolean)
      .some((value) => value!.toLowerCase().includes(needle));
  });
  const visibleArtists = artists.filter((artist) =>
    needle ? artist.name.toLowerCase().includes(needle) : true,
  );

  useEffect(() => {
    const trimmed = initialQuery.trim();
    setQuery(trimmed);
    if (!trimmed) {
      setSearchResults(null);
      setSearchError("");
      setIsSearching(false);
      return;
    }

    let cancelled = false;
    setIsSearching(true);
    setSearchError("");
    setView("records");
    searchAlbums(trimmed)
      .then((found) => {
        if (!cancelled) setSearchResults(found);
      })
      .catch((error) => {
        if (!cancelled) {
          setSearchError(error instanceof Error ? error.message : "Search failed");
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
    const trimmedQuery = query.trim();
    router.replace(trimmedQuery ? `/archive?q=${encodeURIComponent(trimmedQuery)}` : "/archive");
  }

  return (
    <main className="px-4 pb-8 pt-6 text-[#ead4c8] md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#ead4c8]">Archive</h1>
            <p className="mt-1 text-sm text-[#c9a993]">
              {albums.length} records · {stories.length} oral histories
            </p>
          </div>
          <Link
            href="/contribute"
            className="shrink-0 rounded-full bg-[#70402d] px-4 py-2 text-sm font-medium text-[#ead4c8]"
          >
            Contribute
          </Link>
        </div>

        <form onSubmit={handleSearch} className="mt-5 flex gap-2">
          <div className="flex min-w-0 flex-1 items-center rounded-full border border-[#d7b5a0]/25 bg-[#120e0c] px-3 text-[#c98f72]">
            <Search size={15} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search records, artists, or histories"
              aria-label="Search the archive"
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-[#ead4c8] outline-none placeholder:text-[#72594d]"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="rounded-full bg-[#542512] px-4 py-2 text-[10px] uppercase tracking-[0.16em] text-[#D4C3BC] disabled:opacity-50"
          >
            {isSearching ? "Searching" : "Search"}
          </button>
        </form>
        {searchError && <p className="mt-2 text-sm text-[#efb19d]">{searchError}</p>}

        <div className="mt-4 flex items-center gap-2 overflow-x-auto">
          {views.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`shrink-0 rounded-full px-3 py-1 text-sm ${
                view === item.id
                  ? "bg-[#70402d] text-[#ead4c8]"
                  : "bg-[#241812] text-[#c9a993]"
              }`}
            >
              {item.label}
            </button>
          ))}
          <label className="ml-auto flex shrink-0 items-center gap-2 text-xs text-[#c9a993]">
            Genre
            <select
              value={genre}
              onChange={(event) => setGenre(event.target.value)}
              aria-label="Genre"
              className="rounded-full border border-[#d7b5a0]/25 bg-[#120e0c] px-3 py-1 text-sm text-[#ead4c8] outline-none"
            >
              {genres.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {view === "records" && (
          <section className="mt-6">
            {visibleAlbums.length === 0 ? (
              <p className="text-sm text-[#c9a993]">
                {searchResults ? "No records match your search." : "No records yet."}
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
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
                    <Link href={`/archive/${album._id}`} className="mt-2 block">
                      <h2 className="truncate text-sm font-medium text-[#ead4c8]">{album.title}</h2>
                      <p className="truncate text-xs text-[#c9a993]">
                        {album.artist}
                        {album.year ? ` · ${album.year}` : ""}
                      </p>
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {view === "histories" && (
          <section className="mt-6">
            {visibleStories.length === 0 ? (
              <p className="text-sm text-[#c9a993]">No oral histories have been published yet.</p>
            ) : (
              <ul className="divide-y divide-[#d7b5a0]/15">
                {visibleStories.map((story) => (
                  <li key={story._id}>
                    <Link
                      href={`/stories/${story._id}`}
                      className="flex items-center justify-between gap-4 rounded-md py-3 hover:bg-[#241812]"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-[#ead4c8]">
                          {story.title}
                        </span>
                        <span className="block truncate text-xs text-[#c9a993]">
                          {story.artistOrigin}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs text-[#9d7666]">
                        {[story.region, story.era].filter(Boolean).join(" · ")}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {view === "musicians" && (
          <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {visibleArtists.length === 0 && (
              <p className="text-sm text-[#c9a993]">No musicians are catalogued yet.</p>
            )}
            {visibleArtists.map((artist) => (
              <Link
                key={artist.slug}
                href={`/artists/${encodeURIComponent(artist.name)}`}
                className="rounded-md bg-[#241812] p-3 transition hover:bg-[#3a2820]"
              >
                <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-[#3a241c] text-lg text-[#D4C3BC]">
                  {artist.coverImage ? (
                    <img src={artist.coverImage} alt="" className="h-full w-full object-cover" />
                  ) : (
                    artist.name.slice(0, 1)
                  )}
                </span>
                <span className="mt-3 block truncate text-sm font-medium text-[#ead4c8]">
                  {artist.name}
                </span>
                <span className="block text-xs text-[#c9a993]">
                  {artist.albumCount} records
                </span>
              </Link>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
