import Link from "next/link";
import RequireAuth from "@/components/RequireAuth";
import { getArtist } from "@/lib/api";

export default async function ArtistPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artist = await getArtist(slug);

  if (!artist) {
    return (
      <RequireAuth>
        <main className="px-6 py-16 text-[#ead4c8]">Artist not found</main>
      </RequireAuth>
    );
  }

  return (
    <RequireAuth>
      <main className="text-[#ead4c8]">
        <section className="bg-[linear-gradient(180deg,#6a3b24_0%,#0c0908_100%)] px-4 pb-8 pt-10 md:px-8">
          <p className="text-xs uppercase tracking-[0.18em] text-[#ead4c8]/80">Musician</p>
          <h1 className="mt-2 font-serif text-5xl text-[#D4C3BC] sm:text-7xl">{artist.name}</h1>
          <p className="mt-3 text-sm text-[#d9bca6]">
            {artist.albums.length} records · {artist.stories.length} oral histories
          </p>
        </section>

        <div className="mx-auto max-w-7xl px-4 pb-8 md:px-8">
          <section className="mt-2">
            <h2 className="text-xl font-bold text-[#ead4c8]">Records</h2>
            {artist.albums.length === 0 ? (
              <p className="mt-3 text-sm text-[#c9a993]">No records are catalogued for this artist yet.</p>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {artist.albums.map((album) => (
                  <Link key={album._id} href={`/archive/${album._id}`} className="min-w-0">
                    <img
                      src={album.coverImage}
                      alt={album.title}
                      className="aspect-square w-full rounded-md object-cover"
                    />
                    <h3 className="mt-2 truncate text-sm font-medium text-[#ead4c8]">{album.title}</h3>
                    <p className="truncate text-xs text-[#c9a993]">{album.year || "Undated"}</p>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="mt-10">
            <h2 className="text-xl font-bold text-[#ead4c8]">Oral histories</h2>
            {artist.stories.length === 0 ? (
              <p className="mt-3 text-sm text-[#c9a993]">No oral histories are attached to this name yet.</p>
            ) : (
              <ul className="mt-2 divide-y divide-[#d7b5a0]/15">
                {artist.stories.map((story) => (
                  <li key={story._id}>
                    <Link
                      href={`/stories/${story._id}`}
                      className="block rounded-md py-3 text-sm text-[#ead4c8] hover:bg-[#241812]"
                    >
                      {story.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </RequireAuth>
  );
}
