import { Album } from "@/types/album";

const API_URL = "http://localhost:5000/api";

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

export async function loginUser(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Login failed");
  }

  return data;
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

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Registration failed");
  }

  return data;
}

export async function recordAlbumPlay(albumId: string): Promise<void> {
  const token = localStorage.getItem("token");

  await fetch(`${API_URL}/albums/${albumId}/play`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
}

export async function getRecentAlbums(): Promise<Album[]> {
  const token = localStorage.getItem("token");

  if (!token) return [];

  const res = await fetch(`${API_URL}/albums/recent`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) return [];

  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function submitContribution(formData: FormData) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_URL}/contributions`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: formData,
  });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Contribution submission failed");
  }

  return data;
}

export async function getAlbums(): Promise<Album[]> {
  const res = await fetch(`${API_URL}/albums`);

  const data = await res.json();

  // 👇 SAFE CHECK (IMPORTANT)
  if (!Array.isArray(data)) {
    console.error("API did not return array:", data);
    return [];
  }

  return data;
}

export async function getTrendingAlbums(): Promise<Album[]> {
  const res = await fetch(`${API_URL}/albums/trending`);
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
