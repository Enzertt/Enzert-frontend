import ExploreCatalog from "@/components/ExploreCatalog";
import RequireAuth from "@/components/RequireAuth";
import { getAlbums, getStories } from "@/lib/api";

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const [albums, stories] = await Promise.all([getAlbums(), getStories()]);
  return (
    <RequireAuth>
      <ExploreCatalog albums={albums} stories={stories} initialQuery={q ?? ""} />
    </RequireAuth>
  );
}
