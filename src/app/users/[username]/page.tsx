"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import RequireAuth from "@/components/RequireAuth";
import {
  followUser,
  getMyContributions,
  getProfile,
  openDirectMessage,
  PublicProfile,
  submitDraft,
  unfollowUser,
} from "@/lib/api";
import { markLoggedOut } from "@/lib/session";
import { Contribution } from "@/types/archive";

function Profile() {
  const params = useParams<{ username: string }>();
  const router = useRouter();
  const username = decodeURIComponent(params.username);
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [me, setMe] = useState("");
  const [email, setEmail] = useState("");
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");
  const [submissions, setSubmissions] = useState<Contribution[]>([]);
  const [filter, setFilter] = useState<"draft" | "pending" | "approved" | "rejected">("pending");

  useEffect(() => {
    const stored = localStorage.getItem("user");
    const user = stored ? (JSON.parse(stored) as { username?: string; email?: string }) : null;
    setMe(user?.username || "");
    setEmail(user?.email || "");
    void getProfile(username).then(setProfile);
  }, [username]);

  const mine = Boolean(me && profile && me === profile.username);

  useEffect(() => {
    if (!mine) return;
    void getMyContributions()
      .then(setSubmissions)
      .catch((loadError) => {
        setError(loadError instanceof Error ? loadError.message : "Could not load submissions");
      });
  }, [mine]);

  async function message() {
    if (!profile) return;
    setOpening(true);
    setError("");
    try {
      const room = await openDirectMessage(profile.username);
      router.push(`/chat?room=${room._id}`);
    } catch (messageError) {
      setError(messageError instanceof Error ? messageError.message : "Could not open a message");
      setOpening(false);
    }
  }

  async function toggleFollow() {
    if (!profile) return;
    setError("");
    try {
      if (profile.isFollowing) {
        await unfollowUser(profile.username);
        setProfile({ ...profile, isFollowing: false, followers: profile.followers - 1 });
      } else {
        await followUser(profile.username);
        setProfile({ ...profile, isFollowing: true, followers: profile.followers + 1 });
      }
    } catch (followError) {
      setError(followError instanceof Error ? followError.message : "Could not update follow");
    }
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    markLoggedOut();
    window.location.href = "/";
  }

  async function sendDraft(id: string) {
    setError("");
    try {
      const updated = await submitDraft(id);
      setSubmissions((current) => current.map((item) => (item._id === id ? updated : item)));
      setFilter("pending");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not submit the draft");
    }
  }

  if (!profile) {
    return <main className="px-6 py-16 text-[#ead4c8]">Loading profile…</main>;
  }

  return (
    <main className="px-4 pb-8 pt-6 text-[#ead4c8] md:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs uppercase tracking-[0.18em] text-[#c9a993]">Profile</p>
          {mine && (
            <button
              type="button"
              onClick={logout}
              className="shrink-0 rounded-full border border-[#d7b5a0]/30 px-4 py-1.5 text-sm text-[#ead4c8]"
            >
              Logout
            </button>
          )}
          {me && me !== profile.username && (
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => void message()}
                disabled={opening}
                className="rounded-full border border-[#d7b5a0]/30 px-4 py-1.5 text-sm text-[#ead4c8] disabled:opacity-50"
              >
                {opening ? "Opening…" : "Message"}
              </button>
              <button
                type="button"
                onClick={() => void toggleFollow()}
                className="rounded-full bg-[#70402d] px-4 py-1.5 text-sm text-[#ead4c8]"
              >
                {profile.isFollowing ? "Following" : "Follow"}
              </button>
            </div>
          )}
        </div>
        <h1 className="mt-2 font-serif text-5xl text-[#D4C3BC]">{profile.username}</h1>
        {mine && email && <p className="mt-2 text-sm text-[#c9a993]">{email}</p>}
        <p className="mt-3 text-sm text-[#c9a993]">
          {profile.followers} {profile.followers === 1 ? "follower" : "followers"} · {profile.following} following
        </p>
        {error && <p className="mt-2 text-sm text-[#efb19d]">{error}</p>}
        {mine ? (
          <>
            <h2 className="mt-8 text-xl font-bold text-[#ead4c8]">My submissions</h2>
            <p className="mt-1 text-sm text-[#c9a993]">Only you can see drafts, pending, and rejected work.</p>
            <div className="mt-4 flex gap-2 overflow-x-auto">
              {(["draft", "pending", "approved", "rejected"] as const).map((name) => (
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
            <ul className="mt-4 divide-y divide-[#d7b5a0]/15">
              {submissions.filter((item) => item.status === filter).length === 0 && (
                <li className="py-3 text-sm text-[#c9a993]">Nothing in {filter}.</li>
              )}
              {submissions
                .filter((item) => item.status === filter)
                .map((item) => (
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
          </>
        ) : (
          <>
        <h2 className="mt-8 text-xl font-bold text-[#ead4c8]">Approved submissions</h2>
        <ul className="mt-3 divide-y divide-[#d7b5a0]/15">
          {profile.contributions.length === 0 && (
            <li className="py-3 text-sm text-[#c9a993]">No approved submissions yet.</li>
          )}
          {profile.contributions.map((item) => (
            <li key={item._id} className="py-3">
              <span className="block text-sm text-[#ead4c8]">{item.title}</span>
              <span className="block text-xs capitalize text-[#c9a993]">{item.submissionType}</span>
            </li>
          ))}
        </ul>
          </>
        )}
      </div>
    </main>
  );
}

export default function ProfilePage() {
  return (
    <RequireAuth>
      <Profile />
    </RequireAuth>
  );
}
