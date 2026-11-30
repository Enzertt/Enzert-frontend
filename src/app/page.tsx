import { cookies } from "next/headers";
import Hero from "@/components/Hero";
import HeritageArchive from "@/components/HeritageArchive";
import { getAlbums, getTrendingAlbums } from "@/lib/api";

export default async function Page() {
  const loggedIn = (await cookies()).get("enzert_logged_in")?.value === "1";
  if (!loggedIn) return <Hero />;

  const albums = await getAlbums();
  const trendingAlbums = await getTrendingAlbums();

  return <HeritageArchive albums={albums} trendingAlbums={trendingAlbums} />;
}
