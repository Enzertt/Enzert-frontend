"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  ChevronLeft,
  Clock,
  Compass,
  FolderOpen,
  Home,
  Library,
  ListMusic,
  LogIn,
  LogOut,
  MessageCircle,
  Pause,
  Play,
  Plus,
  Repeat,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { usePlayer } from "@/components/PlayerProvider";
import { getRecentAlbums } from "@/lib/api";
import { markLoggedIn, markLoggedOut } from "@/lib/session";
import { Album } from "@/types/album";

type StoredUser = {
  username?: string;
  role?: "user" | "admin";
};

const links = [
  { href: "/", label: "Home", icon: Home },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/archive", label: "Archive", icon: Library },
  { href: "/contribute", label: "Contribute", icon: Plus },
];

const phoneLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/archive", label: "Archive", icon: Library },
  { href: "/recent", label: "Recent", icon: Clock },
  { href: "/submissions", label: "Mine", icon: FolderOpen },
  { href: "/chat", label: "Chat", icon: MessageCircle },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function formatTime(time: number) {
  if (!Number.isFinite(time) || time <= 0) return "0:00";
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export default function AppShell({
  children,
  loggedIn = false,
}: {
  children: React.ReactNode;
  loggedIn?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const player = usePlayer();
  const [user, setUser] = useState<StoredUser | null>(null);
  const [recentAlbums, setRecentAlbums] = useState<Album[]>([]);
  const [searchValue, setSearchValue] = useState("");
  const [queueOpen, setQueueOpen] = useState(false);
  const bare =
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";
  const track = player.album?.tracks[player.trackIndex];
  const showBar = Boolean(player.album && track);
  const played = player.duration ? (player.currentTime / player.duration) * 100 : 0;
  const seekStyle = {
    background: `linear-gradient(to right, #D4C3BC ${played}%, #3a241c ${played}%)`,
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const storedUser = localStorage.getItem("user");
      setUser(storedUser ? (JSON.parse(storedUser) as StoredUser) : null);
      if (localStorage.getItem("token")) {
        void getRecentAlbums().then(setRecentAlbums);
        if (!document.cookie.includes("enzert_logged_in=1")) {
          markLoggedIn();
          router.refresh();
        }
      } else {
        setRecentAlbums([]);
      }
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [pathname, router]);

  useEffect(() => {
    setSearchValue(searchParams.get("q") ?? "");
  }, [searchParams]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchValue.trim();
    router.push(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : "/explore");
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    markLoggedOut();
    window.location.href = "/";
  }

  if (bare || (pathname === "/" && !loggedIn)) return <>{children}</>;

  return (
    <div className="min-h-screen bg-[#0c0908] text-[#ead4c8]">
      <aside
        className={`fixed left-0 top-0 z-30 hidden w-64 flex-col border-r border-[#d7b5a0]/15 bg-[#171311] px-3 py-4 md:flex ${showBar ? "bottom-[5.25rem]" : "bottom-0"}`}
      >
        <Link href="/" className="mb-6 flex items-center gap-3 px-2">
          <img src="/logo.png" alt="Enzert" className="h-11 w-11 object-contain" />
          <span className="font-serif text-xl tracking-[0.18em] text-[#D4C3BC]">
            እንዝርት
          </span>
        </Link>
        <nav className="flex min-h-0 flex-1 flex-col gap-1">
          {links.map((link) => {
            const Icon = link.icon;
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition ${
                  active
                    ? "bg-[#3a241c] text-[#ead4c8]"
                    : "text-[#c9a993] hover:bg-[#241812] hover:text-[#ead4c8]"
                }`}
              >
                <Icon size={18} />
                {link.label}
              </Link>
            );
          })}
          {user?.role === "admin" && (
            <>
              <Link
                href="/admin/contributions"
                className="mt-4 rounded-md px-3 py-2 text-sm text-[#c9a993] hover:bg-[#241812] hover:text-[#ead4c8]"
              >
                Review
              </Link>
              <Link
                href="/admin/albums/new"
                className="rounded-md px-3 py-2 text-sm text-[#c9a993] hover:bg-[#241812] hover:text-[#ead4c8]"
              >
                New album
              </Link>
            </>
          )}
          {user && (
            <>
              <Link
                href="/submissions"
                className={`mt-3 flex items-center gap-3 rounded-md px-3 py-2 text-sm ${
                  isActive(pathname, "/submissions")
                    ? "bg-[#3a241c] text-[#ead4c8]"
                    : "text-[#c9a993] hover:bg-[#241812] hover:text-[#ead4c8]"
                }`}
              >
                <FolderOpen size={18} />
                My submissions
              </Link>
              <Link
                href="/chat"
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm ${
                  isActive(pathname, "/chat")
                    ? "bg-[#3a241c] text-[#ead4c8]"
                    : "text-[#c9a993] hover:bg-[#241812] hover:text-[#ead4c8]"
                }`}
              >
                <MessageCircle size={18} />
                Chat
              </Link>
              <div className="mt-4 flex min-h-0 flex-1 flex-col">
                <p className="px-3 text-[11px] uppercase tracking-[0.14em] text-[#9d7666]">
                  Recently played
                </p>
                <ul className="mt-2 min-h-0 flex-1 space-y-1 overflow-y-auto">
                  {recentAlbums.length === 0 && (
                    <li className="px-3 text-xs text-[#8b6d5e]">Nothing played yet.</li>
                  )}
                  {recentAlbums.map((album) => (
                    <li key={album._id}>
                      <Link
                        href={`/albums/${album._id}`}
                        className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-[#241812]"
                      >
                        <img src={album.coverImage} alt="" className="h-8 w-8 rounded object-cover" />
                        <span className="min-w-0">
                          <span className="block truncate text-xs text-[#ead4c8]">{album.title}</span>
                          <span className="block truncate text-[11px] text-[#c9a993]">{album.artist}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </nav>
        <div className="border-t border-[#d7b5a0]/15 pt-3">
          {user ? (
            <div className="space-y-1">
              {user.username && (
                <Link
                  href={`/users/${encodeURIComponent(user.username)}`}
                  className="block truncate rounded-md px-3 py-2 text-sm text-[#D4C3BC] hover:bg-[#241812] hover:underline"
                >
                  {user.username}
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-[#c9a993] hover:bg-[#241812] hover:text-[#ead4c8]"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-[#c9a993] hover:bg-[#241812] hover:text-[#ead4c8]"
            >
              <LogIn size={18} />
              Login
            </Link>
          )}
        </div>
      </aside>

      <div className={`md:pl-64 ${showBar ? "pb-48 md:pb-28" : "pb-24 md:pb-6"}`}>
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-[#d7b5a0]/15 bg-[#120e0c]/95 px-3 backdrop-blur md:px-5">
          <button
            type="button"
            aria-label="Go back"
            onClick={() => router.back()}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#241812] text-[#ead4c8]"
          >
            <ChevronLeft size={18} />
          </button>
          <form onSubmit={handleSearch} className="flex min-w-0 flex-1 items-center rounded-full border border-[#d7b5a0]/25 bg-[#120e0c] px-3 text-[#c98f72]">
            <Search size={15} />
            <input
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search the archive"
              aria-label="Search the archive"
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-[#ead4c8] outline-none placeholder:text-[#72594d]"
            />
          </form>
          {user ? (
            <span className="hidden max-w-32 truncate rounded-full bg-[#3a241c] px-3 py-1.5 text-xs text-[#ead4c8] sm:inline">
              {user.username || "Archivist"}
            </span>
          ) : (
            <Link
              href="/login"
              className="shrink-0 rounded-full bg-[#70402d] px-3 py-1.5 text-xs font-medium text-[#ead4c8]"
            >
              Login
            </Link>
          )}
        </header>
        {children}
      </div>

      {showBar && player.album && track && (
        <>
          {queueOpen && (
            <aside className="fixed bottom-48 right-3 z-50 w-72 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-md border border-[#d7b5a0]/20 bg-[#1b1411] shadow-2xl md:bottom-24">
              <div className="flex items-center justify-between border-b border-[#d7b5a0]/15 px-3 py-2">
                <p className="text-xs uppercase tracking-[0.16em] text-[#c9a993]">Queue</p>
                <button
                  type="button"
                  onClick={() => setQueueOpen(false)}
                  className="text-xs text-[#D4C3BC]"
                >
                  Close
                </button>
              </div>
              <ul className="max-h-64 overflow-y-auto">
                {player.album.tracks.map((item, index) => (
                  <li key={`${item.title}-${index}`}>
                    <button
                      type="button"
                      onClick={() => player.playAlbum(player.album!, index)}
                      className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-[#241812] ${
                        index === player.trackIndex ? "text-[#D4C3BC]" : "text-[#ead4c8]"
                      }`}
                    >
                      <span className="w-4 text-xs text-[#9d7666]">{index + 1}</span>
                      <span className="min-w-0 flex-1 truncate">{item.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </aside>
          )}
          <div className="fixed bottom-16 left-0 right-0 z-40 border-t border-[#d7b5a0]/20 bg-[#181210]/95 backdrop-blur md:bottom-0">
            <div className="flex items-center gap-2 px-3 pt-2 md:hidden">
              <span className="w-8 text-[10px] tabular-nums text-[#c9a993]">
                {formatTime(player.currentTime)}
              </span>
              <input
                aria-label="Seek through track"
                type="range"
                min="0"
                max={player.duration || 0}
                step="0.1"
                value={player.currentTime}
                onChange={(event) => player.seek(Number(event.target.value))}
                className="seek-bar min-w-0 flex-1"
                style={seekStyle}
              />
              <span className="w-8 text-right text-[10px] tabular-nums text-[#c9a993]">
                {formatTime(player.duration)}
              </span>
            </div>
            <div className="grid h-[4.25rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 md:h-[5.25rem] md:grid-cols-[minmax(180px,1fr)_minmax(280px,1.5fr)_minmax(180px,1fr)] md:gap-4 md:px-4">
              <Link
                href={`/albums/${player.album._id}?track=${player.trackIndex}`}
                className="flex min-w-0 items-center gap-3"
              >
                <img
                  src={player.album.coverImage}
                  alt=""
                  className="h-11 w-11 rounded object-cover md:h-14 md:w-14"
                />
                <span className="min-w-0">
                  <span className="block truncate text-sm text-[#ead4c8]">{track.title}</span>
                  <span className="block truncate text-xs text-[#c9a993]">{player.album.artist}</span>
                </span>
              </Link>

              <div className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-2 text-[#ead4c8] md:gap-4">
                  <button
                    type="button"
                    aria-label="Shuffle"
                    aria-pressed={player.shuffle}
                    onClick={player.toggleShuffle}
                    className={`hidden md:block ${player.shuffle ? "text-[#D4C3BC]" : "text-[#c9a993]"}`}
                  >
                    <Shuffle size={16} />
                  </button>
                  <button type="button" aria-label="Previous track" onClick={player.previous}>
                    <SkipBack size={18} />
                  </button>
                  <button
                    type="button"
                    aria-label={player.isPlaying ? "Pause" : "Play"}
                    onClick={player.toggle}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D4C3BC] text-[#110D0C] transition hover:scale-105"
                  >
                    {player.isPlaying ? (
                      <Pause size={18} fill="currentColor" />
                    ) : (
                      <Play size={18} fill="currentColor" className="translate-x-px" />
                    )}
                  </button>
                  <button type="button" aria-label="Next track" onClick={player.next}>
                    <SkipForward size={18} />
                  </button>
                  <button
                    type="button"
                    aria-label="Open queue"
                    aria-pressed={queueOpen}
                    onClick={() => setQueueOpen((open) => !open)}
                    className={`md:hidden ${queueOpen ? "text-[#D4C3BC]" : "text-[#c9a993]"}`}
                  >
                    <ListMusic size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label="Repeat"
                    aria-pressed={player.repeat}
                    onClick={player.toggleRepeat}
                    className={`hidden md:block ${player.repeat ? "text-[#D4C3BC]" : "text-[#c9a993]"}`}
                  >
                    <Repeat size={16} />
                  </button>
                </div>
                <div className="hidden w-full max-w-xl items-center gap-2 text-[11px] tabular-nums text-[#c9a993] md:flex">
                  <span className="w-9 text-right">{formatTime(player.currentTime)}</span>
                  <input
                    aria-label="Seek through track"
                    type="range"
                    min="0"
                    max={player.duration || 0}
                    step="0.1"
                    value={player.currentTime}
                    onChange={(event) => player.seek(Number(event.target.value))}
                    className="seek-bar min-w-0 flex-1"
                    style={seekStyle}
                  />
                  <span className="w-9">{formatTime(player.duration)}</span>
                </div>
              </div>

              <div className="hidden items-center justify-end gap-3 text-[#c9a993] md:flex">
                <button
                  type="button"
                  aria-label="Open queue"
                  aria-pressed={queueOpen}
                  onClick={() => setQueueOpen((open) => !open)}
                  className={queueOpen ? "text-[#D4C3BC]" : ""}
                >
                  <ListMusic size={18} />
                </button>
                <button
                  type="button"
                  aria-label={player.volume === 0 ? "Unmute" : "Mute"}
                  onClick={() => player.setVolume(player.volume === 0 ? 0.8 : 0)}
                >
                  {player.volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
                <input
                  aria-label="Volume"
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={player.volume}
                  onChange={(event) => player.setVolume(Number(event.target.value))}
                  className="h-1 w-24 accent-[#D4C3BC]"
                />
              </div>
            </div>
          </div>
        </>
      )}

      <nav className="fixed bottom-0 left-0 right-0 z-40 grid h-16 grid-cols-6 border-t border-[#d7b5a0]/20 bg-[#120e0c] text-[9px] uppercase tracking-[0.08em] text-[#c9a993] md:hidden">
        {phoneLinks.map((link) => {
          const Icon = link.icon;
          const active = isActive(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center justify-center gap-1 ${active ? "text-[#ead4c8]" : ""}`}
            >
              <Icon size={18} />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
