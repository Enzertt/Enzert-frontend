"use client";

import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { usePlayer } from "@/components/PlayerProvider";
import { Album } from "@/types/album";

export default function ArchiveRecord({ album }: { album: Album }) {
  const player = usePlayer();
  const active = player.album?._id === album._id;
  const payload = {
    _id: album._id,
    title: album.title,
    artist: album.artist,
    coverImage: album.coverImage,
    tracks: album.tracks ?? [],
  };

  function playTrack(index: number) {
    if (active && player.trackIndex === index) {
      player.toggle();
      return;
    }
    player.playAlbum(payload, index);
  }

  const facts = [album.genre, album.region, album.era, album.instrument].filter(Boolean);

  return (
    <main className="text-[#ead4c8]">
      <section className="bg-[linear-gradient(180deg,#6a3b24_0%,#3a241c_42%,#0c0908_100%)] px-4 pb-6 pt-6 md:px-8 md:pt-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 sm:flex-row sm:items-end">
          <img
            src={album.coverImage}
            alt={album.title}
            className="h-44 w-44 rounded-md object-cover shadow-2xl sm:h-52 sm:w-52"
          />
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#ead4c8]/80">
              Archive record
            </p>
            <h1 className="mt-2 font-serif text-4xl leading-none text-[#D4C3BC] sm:text-6xl">
              {album.title}
            </h1>
            <p className="mt-4 text-sm text-[#ead4c8]">
              <Link
                href={`/artists/${encodeURIComponent(album.artist)}`}
                className="font-medium hover:underline"
              >
                {album.artist}
              </Link>
              {album.year ? <span> · {album.year}</span> : null}
              <span> · {album.tracks?.length || 0} tracks</span>
            </p>
            {facts.length > 0 && (
              <p className="mt-2 text-xs text-[#d9bca6]">{facts.join(" · ")}</p>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-8 md:px-8">
        <div className="flex items-center gap-4 py-4">
          <button
            type="button"
            aria-label={active && player.isPlaying ? "Pause" : "Play"}
            onClick={() => playTrack(active ? player.trackIndex : 0)}
            disabled={!album.tracks?.length}
            className="play-btn h-14 w-14"
          >
            {active && player.isPlaying ? (
              <Pause size={26} fill="currentColor" />
            ) : (
              <Play className="play-icon" size={26} fill="currentColor" />
            )}
          </button>
          <Link href={`/albums/${album._id}`} className="text-sm text-[#c9a993] hover:underline">
            Open player
          </Link>
        </div>

        {album.tracks && album.tracks.length > 0 ? (
          <ul>
            {album.tracks.map((track, index) => {
              const current = active && index === player.trackIndex;
              return (
                <li key={track._id || `${track.title}-${index}`}>
                  <button
                    type="button"
                    onClick={() => playTrack(index)}
                    className="grid w-full grid-cols-[2rem_1fr_auto] items-center gap-3 rounded-md px-2 py-2 text-left hover:bg-[#241812]"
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
                    <span className="text-xs text-[#c9a993]">{track.duration || "—"}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-[#c9a993]">No tracks have been added to this record yet.</p>
        )}

        <p className="mt-8 max-w-2xl text-sm leading-relaxed text-[#d5ae9e]">
          {album.description ||
            "This record is part of the Enzert collection. Listen to the preserved tracks and follow the artist."}
        </p>
      </section>
    </main>
  );
}
