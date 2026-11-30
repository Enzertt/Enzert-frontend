"use client";

import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { getMyContributions, submitDraft } from "@/lib/api";
import { Contribution } from "@/types/archive";

const filters = ["draft", "pending", "approved", "rejected"] as const;

function Submissions() {
  const [items, setItems] = useState<Contribution[]>([]);
  const [filter, setFilter] = useState<(typeof filters)[number]>("pending");
  const [error, setError] = useState("");

  useEffect(() => {
    void getMyContributions().then(setItems).catch((loadError) => {
      setError(loadError instanceof Error ? loadError.message : "Could not load submissions");
    });
  }, []);

  const visible = items.filter((item) => item.status === filter);

  async function sendDraft(id: string) {
    setError("");
    try {
      const updated = await submitDraft(id);
      setItems((current) => current.map((item) => (item._id === id ? updated : item)));
      setFilter("pending");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not submit the draft");
    }
  }

  return (
    <main className="px-4 pb-8 pt-6 text-[#ead4c8] md:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold text-[#ead4c8]">My submissions</h1>
        <p className="mt-1 text-sm text-[#c9a993]">Only you can see drafts, pending, and rejected work.</p>
        <div className="mt-4 flex gap-2 overflow-x-auto">
          {filters.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setFilter(name)}
              className={`shrink-0 rounded-full px-3 py-1 text-sm capitalize ${
                filter === name ? "bg-[#70402d] text-[#ead4c8]" : "bg-[#241812] text-[#c9a993]"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
        {error && <p className="mt-3 text-sm text-[#efb19d]">{error}</p>}
        <ul className="mt-4 divide-y divide-[#d7b5a0]/15">
          {visible.length === 0 && (
            <li className="py-4 text-sm text-[#c9a993]">Nothing in {filter}.</li>
          )}
          {visible.map((item) => (
            <li key={item._id} className="flex items-center justify-between gap-3 py-3">
              <span>
                <span className="block text-sm text-[#ead4c8]">{item.title}</span>
                <span className="block text-xs capitalize text-[#c9a993]">{item.submissionType}</span>
              </span>
              {item.status === "draft" && (
                <button
                  type="button"
                  onClick={() => void sendDraft(item._id)}
                  className="rounded-full bg-[#70402d] px-3 py-1 text-xs text-[#ead4c8]"
                >
                  Submit
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

export default function SubmissionsPage() {
  return (
    <RequireAuth>
      <Submissions />
    </RequireAuth>
  );
}
