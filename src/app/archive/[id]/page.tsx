import ArchiveRecord from "@/components/ArchiveRecord";
import RequireAuth from "@/components/RequireAuth";
import { getAlbums } from "@/lib/api";

export default async function ArchiveAlbumPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const albums = await getAlbums();
  const album = albums.find((item) => item._id === id);

  if (!album) {
    return (
      <RequireAuth>
        <main className="flex min-h-screen items-center justify-center bg-[#161311] text-[#ead4c8]">
          Record not found
        </main>
      </RequireAuth>
    );
  }

  return (
    <RequireAuth>
      <ArchiveRecord album={album} />
    </RequireAuth>
  );
}
