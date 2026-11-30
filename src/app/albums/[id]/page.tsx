import AlbumPlayer from "@/components/AlbumPlayer";
import RequireAuth from "@/components/RequireAuth";
import { getAlbum } from "@/lib/api";

export default async function AlbumPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ track?: string }>;
}) {
  const { id } = await params;
  const { track } = await searchParams;
  const album = await getAlbum(id);

  if (!album) {
    return (
      <RequireAuth>
        <div>Album not found</div>
      </RequireAuth>
    );
  }

  return (
    <RequireAuth>
      <AlbumPlayer
        album={{ ...album, tracks: album.tracks ?? [] }}
        initialTrack={Number(track) || 0}
      />
    </RequireAuth>
  );
}
