"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { usePlayer } from "@/components/PlayerProvider";
import { Album } from "@/types/album";

export default function AlbumCard({ album }: { album: Album }) {
  const { playAlbum } = usePlayer();

  return (
    <div className="group min-w-0 rounded-md p-2 transition hover:bg-[#2a1c16]">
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
        <h3 className="truncate text-sm font-medium text-[#ead4c8]">{album.title}</h3>
        <p className="truncate text-xs text-[#c9a993]">{album.artist}</p>
      </Link>
    </div>
  );
}
