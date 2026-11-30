import Link from "next/link";
import RequireAuth from "@/components/RequireAuth";
import { getStory } from "@/lib/api";

export default async function StoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const story = await getStory(id);

  if (!story) {
    return (
      <RequireAuth>
        <main className="px-6 py-16 text-[#ead4c8]">Oral history not found</main>
      </RequireAuth>
    );
  }

  const facts = [story.scaleQenet, story.region, story.era].filter(Boolean);

  return (
    <RequireAuth>
      <main className="px-4 pb-12 pt-8 text-[#ead4c8] md:px-8">
        <article className="mx-auto max-w-2xl">
          <p className="text-xs uppercase tracking-[0.18em] text-[#c9a993]">Oral history</p>
          <h1 className="mt-2 font-serif text-4xl leading-tight text-[#D4C3BC] sm:text-5xl">
            {story.title}
          </h1>
          <p className="mt-4 text-sm">
            <Link
              href={`/artists/${encodeURIComponent(story.artistOrigin)}`}
              className="font-medium text-[#D4C3BC] hover:underline"
            >
              {story.artistOrigin}
            </Link>
          </p>
          {facts.length > 0 && (
            <p className="mt-2 text-xs text-[#c9a993]">{facts.join(" · ")}</p>
          )}
          <p className="mt-8 whitespace-pre-wrap text-base leading-relaxed text-[#ead4c8]">
            {story.historicalContext}
          </p>
          {story.fileUrl && (
            <a
              href={story.fileUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-block rounded-full bg-[#70402d] px-4 py-2 text-sm font-medium text-[#ead4c8]"
            >
              Open source folio
            </a>
          )}
        </article>
      </main>
    </RequireAuth>
  );
}
