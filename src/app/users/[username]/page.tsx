"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import RequireAuth from "@/components/RequireAuth";
import { followUser, getProfile, openDirectMessage, PublicProfile, unfollowUser } from "@/lib/api";

function Profile() {
  const params = useParams<{ username: string }>();
  const router = useRouter();
  const username = decodeURIComponent(params.username);
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [me, setMe] = useState("");
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("user");
    const user = stored ? (JSON.parse(stored) as { username?: string }) : null;
    setMe(user?.username || "");
    void getProfile(username).then(setProfile);
  }, [username]);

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

  if (!profile) {
    return <main className="px-6 py-16 text-[#ead4c8]">Loading profile…</main>;
  }

  return (
    <main className="px-4 pb-8 pt-6 text-[#ead4c8] md:px-8">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs uppercase tracking-[0.18em] text-[#c9a993]">Profile</p>
        <div className="mt-2 flex items-end justify-between gap-3">
          <h1 className="font-serif text-5xl text-[#D4C3BC]">{profile.username}</h1>
          {me && me !== profile.username && (
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => void message()}
                disabled={opening}
                className="rounded-full border border-[#d7b5a0]/30 px-4 py-2 text-sm text-[#ead4c8] disabled:opacity-50"
              >
                {opening ? "Opening…" : "Message"}
              </button>
              <button
                type="button"
                onClick={() => void toggleFollow()}
                className="rounded-full bg-[#70402d] px-4 py-2 text-sm text-[#ead4c8]"
              >
                {profile.isFollowing ? "Following" : "Follow"}
              </button>
            </div>
          )}
        </div>
        <p className="mt-3 text-sm text-[#c9a993]">
          {profile.followers} {profile.followers === 1 ? "follower" : "followers"} · {profile.following} following
        </p>
        {error && <p className="mt-2 text-sm text-[#efb19d]">{error}</p>}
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
