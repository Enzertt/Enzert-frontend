import ArchiveCatalog from "@/components/ArchiveCatalog";
import RequireAuth from "@/components/RequireAuth";
import { getAlbums, getArtists, getStories } from "@/lib/api";

export default async function ArchivePage() {
  const [albums, stories, artists] = await Promise.all([
    getAlbums(),
    getStories(),
    getArtists(),
  ]);
  return (
    <RequireAuth>
      <ArchiveCatalog albums={albums} stories={stories} artists={artists} />
    </RequireAuth>
  );
}
