"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Play } from "lucide-react";
import { usePlayer } from "@/components/PlayerProvider";
import AlbumCarousel from "@/components/AlbumCarousel";
import { Album } from "@/types/album";
import {
  ContributorRank,
  getContributorOfTheWeek,
  getRecentAlbums,
  getTopContributors,
  subscribeToJournal,
} from "@/lib/api";

type HeritageArchiveProps = {
  albums: Album[];
  trendingAlbums: Album[];
};

function toPlayerAlbum(album: Album) {
  return {
    _id: album._id,
    title: album.title,
    artist: album.artist,
    coverImage: album.coverImage,
    tracks: album.tracks ?? [],
  };
}

export default function HeritageArchive({
  albums,
  trendingAlbums,
}: HeritageArchiveProps) {
  const { playAlbum } = usePlayer();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [subscribeError, setSubscribeError] = useState("");
  const [recentAlbums, setRecentAlbums] = useState<Album[]>([]);
  const [topContributors, setTopContributors] = useState<ContributorRank[]>([]);
  const [weekContributor, setWeekContributor] = useState<ContributorRank | null>(null);
  const [greeting, setGreeting] = useState("Welcome back");

  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(
      hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening",
    );
    if (localStorage.getItem("token")) {
      void getRecentAlbums().then(setRecentAlbums);
    }
    void getTopContributors().then(setTopContributors);
    void getContributorOfTheWeek().then(setWeekContributor);
  }, []);

  async function handleSubscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubscribeError("");
    try {
      await subscribeToJournal(email);
      setSubscribed(true);
    } catch (error) {
      setSubscribeError(
        error instanceof Error ? error.message : "Subscription failed",
      );
    }
  }

  const moreAlbums = albums
    .filter((album) => !trendingAlbums.some((trending) => trending._id === album._id))
    .slice(0, 8);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-6 text-[#ead4c8] md:px-8">
      <h1 className="text-3xl font-bold text-[#ead4c8]">{greeting}</h1>

      <section className="mt-6">
        <div className="mb-3 flex items-end justify-between">
          <h2 className="text-xl font-bold text-[#ead4c8]">Recently played</h2>
          <Link href="/archive" className="text-sm text-[#c9a993] hover:underline">
            Show all
          </Link>
        </div>
        {recentAlbums.length === 0 ? (
          <p className="rounded-md bg-[#241812] px-4 py-3 text-sm text-[#c9a993]">
            Play a record and it will show up here.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {recentAlbums.map((album) => (
              <div
                key={album._id}
                className="group flex items-center gap-3 overflow-hidden rounded-md bg-[#2a1c16] pr-3 transition hover:bg-[#3a2820]"
              >
                <Link href={`/albums/${album._id}`} className="flex min-w-0 flex-1 items-center gap-3">
                  <img
                    src={album.coverImage}
                    alt=""
                    className="h-14 w-14 object-cover"
                  />
                  <span className="truncate text-sm font-medium text-[#ead4c8]">
                    {album.title}
                  </span>
                </Link>
                <button
                  type="button"
                  aria-label={`Play ${album.title}`}
                  onClick={() => playAlbum(toPlayerAlbum(album), 0)}
                  className="play-btn h-10 w-10 opacity-0 group-hover:opacity-100 max-md:opacity-100"
                >
                  <Play className="play-icon" size={18} fill="currentColor" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10 grid gap-3 md:grid-cols-[220px_1fr]">
        <div className="rounded-md bg-[#241812] p-4">
          <h2 className="text-sm font-bold text-[#ead4c8]">Contributor of the week</h2>
          {weekContributor ? (
            <Link href={`/users/${encodeURIComponent(weekContributor.username)}`} className="mt-2 block hover:underline">
              <span className="block text-[#D4C3BC]">{weekContributor.username}</span>
              <span className="text-xs text-[#c9a993]">{weekContributor.count} approved</span>
            </Link>
          ) : (
            <p className="mt-2 text-sm text-[#c9a993]">No approvals this week yet.</p>
          )}
        </div>
        <div className="rounded-md bg-[#241812] p-4">
          <h2 className="text-sm font-bold text-[#ead4c8]">Top contributors</h2>
          {topContributors.length === 0 ? (
            <p className="mt-2 text-sm text-[#c9a993]">Approved submissions will rank people here.</p>
          ) : (
            <ul className="mt-2 grid gap-1 sm:grid-cols-2">
              {topContributors.map((person) => (
                <li key={person.username}>
                  <Link href={`/users/${encodeURIComponent(person.username)}`} className="flex justify-between text-sm hover:underline">
                    <span className="text-[#ead4c8]">{person.username}</span>
                    <span className="text-[#c9a993]">{person.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-xl font-bold text-[#ead4c8]">Trending</h2>
          <Link href="/explore" className="text-sm text-[#c9a993] hover:underline">
            Show all
          </Link>
        </div>
        <AlbumCarousel albums={trendingAlbums} />
      </section>

      {moreAlbums.length > 0 && (
        <section className="mt-10">
          <div className="mb-4 flex items-end justify-between">
            <h2 className="text-xl font-bold text-[#ead4c8]">From the archive</h2>
            <Link href="/archive" className="text-sm text-[#c9a993] hover:underline">
              Show all
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {moreAlbums.map((album) => (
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
                    onClick={() => playAlbum(toPlayerAlbum(album), 0)}
                    className="play-btn absolute bottom-2 right-2 z-10 h-12 w-12 opacity-0 group-hover:opacity-100 max-md:opacity-100"
                  >
                    <Play className="play-icon" size={22} fill="currentColor" />
                  </button>
                </div>
                <Link href={`/archive/${album._id}`} className="mt-2 block">
                  <h3 className="truncate text-sm font-medium text-[#ead4c8]">{album.title}</h3>
                  <p className="truncate text-xs text-[#c9a993]">{album.artist}</p>
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="mt-12 flex flex-col gap-4 rounded-lg bg-[#241812] px-5 py-4 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <h2 className="font-serif text-xl text-[#D4C3BC]">Preservation Journal</h2>
          <p className="mt-1 text-sm text-[#c9a993]">
            Monthly notes on restored recordings and Ethiopian music history.
          </p>
        </div>
        {subscribed ? (
          <p className="text-sm text-[#D4C3BC]">You&apos;re on the list.</p>
        ) : (
          <form onSubmit={handleSubscribe} className="flex w-full gap-2 sm:w-auto">
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email address"
              aria-label="Email address"
              className="min-w-0 flex-1 rounded-full bg-[#120e0c] px-4 py-2 text-sm text-[#ead4c8] outline-none placeholder:text-[#8b6d5e] sm:w-64"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-[#70402d] px-4 py-2 text-sm font-medium text-[#ead4c8]"
            >
              Subscribe
            </button>
          </form>
        )}
      </section>
      {subscribeError && <p className="mt-2 text-sm text-[#efb19d]">{subscribeError}</p>}
    </div>
  );
}
