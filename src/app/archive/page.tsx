import ArchiveCatalog from "@/components/ArchiveCatalog";
import { getAlbums } from "@/lib/api";

export default async function ArchivePage() {
  const albums = await getAlbums();
  return <ArchiveCatalog albums={albums} />;
}
