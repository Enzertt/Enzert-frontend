import { redirect } from "next/navigation";

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim();
  redirect(query ? `/archive?q=${encodeURIComponent(query)}` : "/archive");
}
