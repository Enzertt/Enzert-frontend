"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getContributions, reviewContribution } from "@/lib/api";
import { Contribution } from "@/types/archive";

export default function ReviewContributionsPage() {
  const router = useRouter();
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [message, setMessage] = useState("");
  const [loadingId, setLoadingId] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("user");
    const user = stored ? (JSON.parse(stored) as { role?: string }) : null;
    if (!localStorage.getItem("token") || user?.role !== "admin") {
      router.replace("/login");
      return;
    }

    void getContributions()
      .then(setContributions)
      .catch((error) =>
        setMessage(error instanceof Error ? error.message : "Could not load contributions"),
      );
  }, [router]);

  async function review(id: string, status: "approved" | "rejected") {
    setLoadingId(id);
    setMessage("");
    try {
      await reviewContribution(id, status);
      setContributions((current) =>
        current.map((item) => (item._id === id ? { ...item, status } : item)),
      );
      setMessage(status === "approved" ? "Published to the archive." : "Contribution rejected.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Review failed");
    } finally {
      setLoadingId("");
    }
  }

  const pending = contributions.filter((item) => item.status === "pending");
  const reviewed = contributions.filter(
    (item) => item.status === "approved" || item.status === "rejected",
  );

  return (
    <main className="min-h-screen bg-[#110D0C] px-5 pb-16 pt-6 text-[#ead4c8]">
      <div className="mx-auto max-w-3xl">
        <p className="text-[10px] uppercase tracking-[0.28em] text-[#c98f72]">Heritage board</p>
        <h1 className="mt-2 font-serif text-4xl text-[#D4C3BC]">Review contributions</h1>
        <p className="mt-3 text-sm text-[#d5ae9e]">
          Approving a song or album publishes a record. Approving a story publishes an oral history.
        </p>
        <Link href="/admin/albums/new" className="mt-4 inline-block text-sm text-[#D4C3BC] underline">
          Create an album directly
        </Link>
        {message && <p className="mt-4 text-sm text-[#D4C3BC]">{message}</p>}

        <section className="mt-10 space-y-4">
          {pending.length === 0 && (
            <p className="border border-[#d7b5a0]/20 p-5 text-sm text-[#b98d7a]">
              No contributions are waiting for review.
            </p>
          )}
          {pending.map((item) => (
            <article key={item._id} className="border border-[#d7b5a0]/25 bg-[#211d1b] p-5">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#c98f72]">{item.submissionType}</p>
              <h2 className="mt-2 font-serif text-2xl">{item.title}</h2>
              <p className="mt-1 text-sm italic text-[#d09f8a]">{item.artistOrigin}</p>
              {item.scaleQenet && <p className="mt-2 text-xs text-[#b98d7a]">{item.scaleQenet}</p>}
              <p className="mt-3 text-sm leading-relaxed text-[#e0c0b0]">{item.historicalContext}</p>
              {item.coverUrl && (
                <a href={item.coverUrl} className="mt-3 inline-block text-xs text-[#D4C3BC] underline" target="_blank" rel="noreferrer">
                  Open cover
                </a>
              )}
              {item.tracks && item.tracks.length > 0 && (
                <ul className="mt-3 space-y-1">
                  {item.tracks.map((track) => (
                    <li key={track.audioUrl}>
                      <a href={track.audioUrl} className="text-xs text-[#D4C3BC] underline" target="_blank" rel="noreferrer">
                        {track.title || "Track"}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              {item.fileUrl && (
                <a href={item.fileUrl} className="mt-3 inline-block text-xs text-[#D4C3BC] underline" target="_blank" rel="noreferrer">
                  Open uploaded file
                </a>
              )}
              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  disabled={loadingId === item._id}
                  onClick={() => review(item._id, "approved")}
                  className="bg-[#70402d] px-4 py-2 text-xs uppercase tracking-[0.14em] text-[#D4C3BC] disabled:opacity-50"
                >
                  Approve
                </button>
                <button
                  type="button"
                  disabled={loadingId === item._id}
                  onClick={() => review(item._id, "rejected")}
                  className="border border-[#a45f4c] px-4 py-2 text-xs uppercase tracking-[0.14em] text-[#efb19d] disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            </article>
          ))}
        </section>

        {reviewed.length > 0 && (
          <section className="mt-12">
            <h2 className="font-serif text-2xl text-[#D4C3BC]">Already reviewed</h2>
            <ul className="mt-4 divide-y divide-[#d7b5a0]/20 border-y border-[#d7b5a0]/20">
              {reviewed.map((item) => (
                <li key={item._id} className="flex items-center justify-between py-3 text-sm">
                  <span>
                    {item.title}
                    <span className="ml-2 text-[#9d7666]">{item.submissionType}</span>
                  </span>
                  <span className="uppercase tracking-[0.14em] text-[#c98f72]">{item.status}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
