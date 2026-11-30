"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Play } from "lucide-react";
import RequireAuth from "@/components/RequireAuth";
import { usePlayer } from "@/components/PlayerProvider";
import { getRecentAlbums } from "@/lib/api";
import { Album } from "@/types/album";

function Recent() {
  const { playAlbum } = usePlayer();
  const [albums, setAlbums] = useState<Album[]>([]);

  useEffect(() => {
    void getRecentAlbums().then(setAlbums);
  }, []);

  return (
    <main className="px-4 pb-8 pt-6 text-[#ead4c8] md:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold text-[#ead4c8]">Recently played</h1>
        {albums.length === 0 ? (
          <p className="mt-4 text-sm text-[#c9a993]">Play a record and it will show up here.</p>
        ) : (
          <ul className="mt-4 divide-y divide-[#d7b5a0]/15">
            {albums.map((album) => (
              <li key={album._id} className="flex items-center gap-3 py-3">
                <img src={album.coverImage} alt="" className="h-12 w-12 rounded object-cover" />
                <Link href={`/albums/${album._id}`} className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-[#ead4c8]">{album.title}</span>
                  <span className="block truncate text-xs text-[#c9a993]">{album.artist}</span>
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
                  className="play-btn h-9 w-9"
                >
                  <Play className="play-icon" size={16} fill="currentColor" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}

export default function RecentPage() {
  return (
    <RequireAuth>
      <Recent />
    </RequireAuth>
  );
}
