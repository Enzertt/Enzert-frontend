"use client";

import AlbumCard from "./AlbumCard";
import { Album } from "@/types/album";

type Props = {
  albums: Album[];
};

export default function AlbumCarousel({ albums }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto scroll-smooth scrollbar-hide snap-x snap-mandatory">
      {albums.map((album) => (
        <div key={album._id} className="w-40 flex-shrink-0 snap-start">
          <AlbumCard album={album} />
        </div>
      ))}
    </div>
  );
}
