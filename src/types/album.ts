export type Track = {
  _id?: string;
  title: string;
  duration?: string;
  audioUrl?: string;
};

export type Album = {
  _id: string;
  title: string;
  artist: string;
  genre?: string;
  region?: string;
  era?: string;
  instrument?: string;
  coverImage: string;
  year?: number;
  description?: string;
  featured?: boolean;
  playCount?: number;
  tracks?: Track[];
};
