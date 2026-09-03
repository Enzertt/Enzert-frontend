import Hero from "@/components/Hero";
import { getAlbums, getTrendingAlbums } from "@/lib/api";
import AlbumCarousel from "@/components/AlbumCarousel";
import HeritageArchive from "@/components/HeritageArchive";
export default async function Page() {
  const albums = await getAlbums();
  const trendingAlbums = await getTrendingAlbums();

  return (
    <>
      <Hero />
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="flex items-center justify-between ">
          {" "}
          <h2 className="text-yxl font-bold mb-8 text-[#D4C3BC]">
            Trending Collections
          </h2>
          <span className="text-[#46291B]">View Archive</span>
        </div>

        <AlbumCarousel albums={trendingAlbums} />
      </section>
      <HeritageArchive albums={albums} />
    </>
  );
}
