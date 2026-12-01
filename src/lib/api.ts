import { Album } from "@/types/album";
import {
  ArtistProfile,
  ArtistSummary,
  Contribution,
  Story,
} from "@/types/archive";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export type LoginResponse = {
  message: string;
  token: string;
  user: {
    id: string;
    email: string;
    username: string;
    role: "user" | "admin";
  };
};

function authHeaders(extra?: HeadersInit): HeadersInit {
  const token =
    typeof window === "undefined" ? null : localStorage.getItem("token");

  return {
    ...(extra || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function readJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  let data: T & { message?: string };
  try {
    data = text ? JSON.parse(text) : ({} as T & { message?: string });
  } catch {
    throw new Error("The server sent a page instead of a response");
  }
  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data;
}

export async function loginUser(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  return readJson<LoginResponse>(res);
}

export async function registerUser(
  username: string,
  email: string,
  password: string,
): Promise<LoginResponse> {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, password }),
  });

  return readJson<LoginResponse>(res);
}

export async function requestPasswordReset(email: string): Promise<{
  message: string;
  resetUrl?: string;
}> {
  const res = await fetch(`${API_URL}/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  return readJson(res);
}

export async function resetPassword(token: string, password: string) {
  const res = await fetch(`${API_URL}/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, password }),
  });

  return readJson<{ message: string }>(res);
}

export async function recordAlbumPlay(albumId: string): Promise<void> {
  await fetch(`${API_URL}/albums/${albumId}/play`, {
    method: "POST",
    headers: authHeaders(),
  });
}

export async function getRecentAlbums(): Promise<Album[]> {
  const token =
    typeof window === "undefined" ? null : localStorage.getItem("token");

  if (!token) return [];

  const res = await fetch(`${API_URL}/albums/recent`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) return [];

  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function submitContribution(formData: FormData) {
  const res = await fetch(`${API_URL}/contributions`, {
    method: "POST",
    headers: authHeaders(),
    body: formData,
  });

  return readJson(res);
}

export async function getContributions(): Promise<Contribution[]> {
  const res = await fetch(`${API_URL}/contributions`, {
    headers: authHeaders(),
    cache: "no-store",
  });
  const data = await readJson<Contribution[]>(res);
  return Array.isArray(data) ? data : [];
}

export async function reviewContribution(
  id: string,
  status: "approved" | "rejected",
) {
  const res = await fetch(`${API_URL}/contributions/${id}`, {
    method: "PATCH",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ status }),
  });

  return readJson(res);
}

export async function getAlbums(): Promise<Album[]> {
  const res = await fetch(`${API_URL}/albums`, { cache: "no-store" });
  const data = await res.json();

  if (!Array.isArray(data)) {
    console.error("API did not return array:", data);
    return [];
  }

  return data;
}

export async function getFeaturedAlbums(): Promise<Album[]> {
  const res = await fetch(`${API_URL}/albums/featured`, { cache: "no-store" });
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function getAlbum(id: string): Promise<Album | null> {
  const res = await fetch(`${API_URL}/albums/${id}`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}

export async function getTrendingAlbums(): Promise<Album[]> {
  const res = await fetch(`${API_URL}/albums/trending`, { cache: "no-store" });
  const data = await res.json();

  if (!Array.isArray(data)) {
    console.error("Trending API did not return an array:", data);
    return [];
  }

  return data;
}

export async function searchAlbums(query: string): Promise<Album[]> {
  const res = await fetch(
    `${API_URL}/albums/search?q=${encodeURIComponent(query)}`,
  );
  const data = await res.json();

  if (!Array.isArray(data)) {
    throw new Error(data.message || "Search failed");
  }

  return data;
}

export async function getStories(query = ""): Promise<Story[]> {
  const path = query
    ? `/stories?q=${encodeURIComponent(query)}`
    : "/stories";
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function getStory(id: string): Promise<Story | null> {
  const res = await fetch(`${API_URL}/stories/${id}`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}

export async function getArtists(): Promise<ArtistSummary[]> {
  const res = await fetch(`${API_URL}/artists`, { cache: "no-store" });
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function getArtist(slug: string): Promise<ArtistProfile | null> {
  const res = await fetch(`${API_URL}/artists/${encodeURIComponent(slug)}`, {
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json();
}

export async function subscribeToJournal(email: string) {
  const res = await fetch(`${API_URL}/subscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  return readJson<{ message: string }>(res);
}

export async function uploadAudio(file: File) {
  const data = new FormData();
  data.append("audio", file);
  const res = await fetch(`${API_URL}/upload/audio`, {
    method: "POST",
    headers: authHeaders(),
    body: data,
  });
  return readJson<{ audioUrl: string }>(res);
}

export async function uploadImage(file: File) {
  const data = new FormData();
  data.append("image", file);
  const res = await fetch(`${API_URL}/upload/image`, {
    method: "POST",
    headers: authHeaders(),
    body: data,
  });
  return readJson<{ imageUrl: string }>(res);
}

export async function getMyContributions(): Promise<Contribution[]> {
  const res = await fetch(`${API_URL}/contributions/mine`, {
    headers: authHeaders(),
    cache: "no-store",
  });
  return readJson<Contribution[]>(res);
}

export async function submitDraft(id: string) {
  const res = await fetch(`${API_URL}/contributions/mine/${id}`, {
    method: "PATCH",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ status: "pending" }),
  });
  return readJson<Contribution>(res);
}

export type ContributorRank = { username: string; count: number };

export async function getTopContributors(): Promise<ContributorRank[]> {
  const res = await fetch(`${API_URL}/users/top`, { cache: "no-store" });
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function getContributorOfTheWeek(): Promise<ContributorRank | null> {
  const res = await fetch(`${API_URL}/users/week`, { cache: "no-store" });
  if (!res.ok) return null;
  const data = await res.json();
  return data?.username ? data : null;
}

export type PublicProfile = {
  username: string;
  followers: number;
  following: number;
  isFollowing: boolean;
  contributions: { _id: string; title: string; submissionType: string }[];
};

export async function getProfile(username: string): Promise<PublicProfile | null> {
  const res = await fetch(`${API_URL}/users/${encodeURIComponent(username)}`, {
    headers: authHeaders(),
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json();
}

export async function followUser(username: string) {
  const res = await fetch(`${API_URL}/users/${encodeURIComponent(username)}/follow`, {
    method: "POST",
    headers: authHeaders(),
  });
  return readJson(res);
}

export async function unfollowUser(username: string) {
  const res = await fetch(`${API_URL}/users/${encodeURIComponent(username)}/follow`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return readJson(res);
}

export type ChatMember = { _id: string; username: string };
export type ChatPreview = {
  text: string;
  createdAt: string;
  author?: { username: string };
};
export type ChatRoom = {
  _id: string;
  name: string;
  kind: "general" | "group" | "dm";
  members: ChatMember[];
  updatedAt?: string;
  lastMessage?: ChatPreview | null;
};
export type ChatMessage = {
  _id: string;
  text: string;
  createdAt: string;
  author: ChatMember;
  replyTo?: { _id: string; text: string; author?: { username?: string } } | null;
  forwarded?: boolean;
  pinned?: boolean;
  editedAt?: string;
};

export type ChatSearch = {
  people: { username: string }[];
  rooms: (ChatRoom & { joined?: boolean; createdBy?: string })[];
};

export async function searchChat(query: string): Promise<ChatSearch> {
  const res = await fetch(`${API_URL}/chat/search?q=${encodeURIComponent(query)}`, {
    headers: authHeaders(),
    cache: "no-store",
  });
  return readJson<ChatSearch>(res);
}

export async function joinChatRoom(roomId: string) {
  const res = await fetch(`${API_URL}/chat/rooms/${roomId}/join`, {
    method: "POST",
    headers: authHeaders(),
  });
  return readJson<ChatRoom>(res);
}

export async function getChatRooms(): Promise<ChatRoom[]> {
  const res = await fetch(`${API_URL}/chat/rooms`, { headers: authHeaders(), cache: "no-store" });
  return readJson<ChatRoom[]>(res);
}

export async function createChatRoom(name: string, members: string[]) {
  const res = await fetch(`${API_URL}/chat/rooms`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ name, members }),
  });
  return readJson<ChatRoom>(res);
}

export async function openDirectMessage(username: string) {
  const res = await fetch(`${API_URL}/chat/dm`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ username }),
  });
  return readJson<ChatRoom>(res);
}

export async function addRoomMember(roomId: string, username: string) {
  const res = await fetch(`${API_URL}/chat/rooms/${roomId}/members`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ username }),
  });
  return readJson<ChatRoom>(res);
}

export async function getChatMessages(roomId: string): Promise<ChatMessage[]> {
  const res = await fetch(`${API_URL}/chat/rooms/${roomId}/messages`, {
    headers: authHeaders(),
    cache: "no-store",
  });
  return readJson<ChatMessage[]>(res);
}

export async function sendChatMessage(roomId: string, text: string, replyTo?: string) {
  const res = await fetch(`${API_URL}/chat/rooms/${roomId}/messages`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ text, replyTo }),
  });
  return readJson<ChatMessage>(res);
}

export async function updateChatMessage(roomId: string, messageId: string, text: string) {
  const res = await fetch(`${API_URL}/chat/rooms/${roomId}/messages/${messageId}`, {
    method: "PATCH",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ text }),
  });
  return readJson<ChatMessage>(res);
}

export async function deleteChatMessage(roomId: string, messageId: string) {
  const res = await fetch(`${API_URL}/chat/rooms/${roomId}/messages/${messageId}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return readJson(res);
}

export async function pinChatMessage(roomId: string, messageId: string) {
  const res = await fetch(`${API_URL}/chat/rooms/${roomId}/messages/${messageId}/pin`, {
    method: "POST",
    headers: authHeaders(),
  });
  return readJson<ChatMessage>(res);
}

export async function forwardChatMessage(roomId: string, messageId: string, destinationId: string) {
  const res = await fetch(`${API_URL}/chat/rooms/${roomId}/messages/${messageId}/forward`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ roomId: destinationId }),
  });
  return readJson<ChatMessage>(res);
}

export async function createAlbum(album: Record<string, unknown>) {
  const res = await fetch(`${API_URL}/albums`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(album),
  });
  return readJson(res);
}
