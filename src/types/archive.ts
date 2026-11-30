import { Album } from "@/types/album";

export type Story = {
  _id: string;
  title: string;
  artistOrigin: string;
  scaleQenet?: string;
  historicalContext: string;
  fileUrl?: string;
  region?: string;
  era?: string;
  createdAt?: string;
};

export type ArtistSummary = {
  name: string;
  slug: string;
  albumCount: number;
  storyCount: number;
  coverImage?: string;
};

export type ArtistProfile = {
  name: string;
  albums: Album[];
  stories: Story[];
};

export type Contribution = {
  _id: string;
  submissionType: "song" | "album" | "story";
  title: string;
  artistOrigin: string;
  scaleQenet?: string;
  historicalContext: string;
  fileUrl?: string;
  coverUrl?: string;
  tracks?: { title: string; audioUrl: string }[];
  status: "draft" | "pending" | "approved" | "rejected";
  createdAt?: string;
};
