"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { PlayerAlbum, usePlayer, usePlayerClock } from "@/components/PlayerProvider";
import { Clock, Pause, Play, Shuffle } from "lucide-react";

function TrackLength({ active, fallback }: { active: boolean; fallback: string }) {
  if (!active) {
    return <span className="text-xs tabular-nums text-[#c9a993]">{fallback}</span>;
  }
  return <ActiveLength fallback={fallback} />;
}

function ActiveLength({ fallback }: { fallback: string }) {
  const { duration } = usePlayerClock();
  return (
    <span className="text-xs tabular-nums text-[#c9a993]">
      {duration ? formatTime(duration) : fallback}
    </span>
  );
}

function formatTime(time: number) {
  if (!time) return "0:00";
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export default function AlbumPlayer({
  album,
  initialTrack = 0,
}: {
  album: PlayerAlbum & { year?: number };
  initialTrack?: number;
}) {
  const player = usePlayer();
  const playerRef = useRef(player);
  playerRef.current = player;

  useEffect(() => {
    const current = playerRef.current;
    if (current.album?._id === album._id && current.trackIndex === initialTrack) {
      return;
    }
    current.playAlbum(album, initialTrack);
  }, [album, initialTrack]);

  const active = player.album?._id === album._id;
  const trackIndex = active ? player.trackIndex : initialTrack;
  const currentTrack = album.tracks[trackIndex];

  function playTrack(index: number) {
    if (active && player.trackIndex === index) {
      player.toggle();
      return;
    }
    player.playAlbum(album, index);
  }

  return (
    <main className="text-[#ead4c8]">
      <section className="bg-[linear-gradient(180deg,#6a3b24_0%,#3a241c_42%,#0c0908_100%)] px-4 pb-6 pt-6 md:px-8 md:pt-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
          <img
            src={album.coverImage}
            alt={album.title}
            className="h-44 w-44 rounded-md object-cover shadow-2xl sm:h-52 sm:w-52"
          />
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#ead4c8]/80">
              Album
            </p>
            <h1 className="mt-2 font-serif text-4xl leading-none text-[#D4C3BC] sm:text-6xl">
              {album.title}
            </h1>
            <p className="mt-4 text-sm text-[#ead4c8]">
              <Link href={`/artists/${encodeURIComponent(album.artist)}`} className="font-medium hover:underline">
                {album.artist}
              </Link>
              {album.year ? <span> · {album.year}</span> : null}
              <span> · {album.tracks.length} tracks</span>
            </p>
          </div>
        </div>
      </section>

      <section className="px-4 pb-6 md:px-8">
        {album.tracks.length > 0 && (
          <div className="flex items-center gap-4 py-4">
            <button
              type="button"
              aria-label={active && player.isPlaying ? "Pause" : "Play"}
              onClick={() => playTrack(trackIndex)}
              className="play-btn h-14 w-14"
            >
              {active && player.isPlaying ? (
                <Pause size={26} fill="currentColor" />
              ) : (
                <Play className="play-icon" size={26} fill="currentColor" />
              )}
            </button>
            <button
              type="button"
              aria-label="Shuffle"
              aria-pressed={player.shuffle}
              onClick={player.toggleShuffle}
              className={player.shuffle ? "text-[#D4C3BC]" : "text-[#c9a993] hover:text-[#ead4c8]"}
            >
              <Shuffle size={22} />
            </button>
            <Link
              href={`/archive/${album._id}`}
              className="text-sm text-[#c9a993] hover:text-[#ead4c8] hover:underline"
            >
              Open dossier
            </Link>
          </div>
        )}

        {album.tracks.length === 0 ? (
          <p className="py-8 text-sm text-[#c9a993]">No tracks available for this album.</p>
        ) : (
          <div>
            <div className="grid grid-cols-[2rem_1fr_auto] gap-3 border-b border-[#d7b5a0]/15 px-3 pb-2 text-xs uppercase tracking-[0.14em] text-[#9d7666]">
              <span>#</span>
              <span>Title</span>
              <Clock size={14} />
            </div>
            <ul className="mt-2">
              {album.tracks.map((track, index) => {
                const current = active && index === player.trackIndex;
                return (
                  <li key={track._id || `${track.title}-${index}`}>
                    <button
                      type="button"
                      onClick={() => playTrack(index)}
                      className="grid w-full grid-cols-[2rem_1fr_auto] items-center gap-3 rounded-md px-3 py-2 text-left hover:bg-[#241812]"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#70402d] text-[#ead4c8]">
                        {current && player.isPlaying ? (
                          <Pause size={14} fill="currentColor" />
                        ) : (
                          <Play size={14} fill="currentColor" className="translate-x-px" />
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className={`block truncate text-sm ${current ? "text-[#D4C3BC]" : "text-[#ead4c8]"}`}>
                          {track.title}
                        </span>
                        <span className="block truncate text-xs text-[#c9a993]">{album.artist}</span>
                      </span>
                      <TrackLength active={current} fallback={track.duration || "—"} />
                    </button>
                  </li>
                );
              })}
            </ul>
            {currentTrack && (
              <p className="px-3 pt-4 text-xs text-[#9d7666]">
                Playing {currentTrack.title}
              </p>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
