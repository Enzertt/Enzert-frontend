"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { recordAlbumPlay } from "@/lib/api";
import { Track } from "@/types/album";

export type PlayerAlbum = {
  _id: string;
  title: string;
  artist: string;
  coverImage: string;
  tracks: Track[];
};

type PlayerValue = {
  album: PlayerAlbum | null;
  trackIndex: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  shuffle: boolean;
  repeat: boolean;
  playAlbum: (album: PlayerAlbum, index?: number) => void;
  toggle: () => void;
  next: () => void;
  previous: () => void;
  seek: (time: number) => void;
  setVolume: (value: number) => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
};

const PlayerContext = createContext<PlayerValue | null>(null);

export function usePlayer() {
  const value = useContext(PlayerContext);
  if (!value) {
    throw new Error("usePlayer must be used inside PlayerProvider");
  }
  return value;
}

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const recordedAlbum = useRef<string | null>(null);
  const [album, setAlbum] = useState<PlayerAlbum | null>(null);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(1);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);

  const track = album?.tracks[trackIndex];

  function playAlbum(nextAlbum: PlayerAlbum, index = 0) {
    const last = Math.max(nextAlbum.tracks.length - 1, 0);
    const safeIndex = Math.min(Math.max(index, 0), last);
    setAlbum({ ...nextAlbum, tracks: nextAlbum.tracks ?? [] });
    setTrackIndex(safeIndex);
    setCurrentTime(0);
    setIsPlaying(nextAlbum.tracks.length > 0);
    if (recordedAlbum.current !== nextAlbum._id) {
      recordedAlbum.current = nextAlbum._id;
      void recordAlbumPlay(nextAlbum._id);
    }
  }

  function toggle() {
    if (!album?.tracks.length) return;
    setIsPlaying((playing) => !playing);
  }

  function next() {
    if (!album?.tracks.length) return;
    if (shuffle && album.tracks.length > 1) {
      let nextIndex = trackIndex;
      while (nextIndex === trackIndex) {
        nextIndex = Math.floor(Math.random() * album.tracks.length);
      }
      setTrackIndex(nextIndex);
      setIsPlaying(true);
      return;
    }
    if (trackIndex < album.tracks.length - 1) {
      setTrackIndex((index) => index + 1);
      setIsPlaying(true);
      return;
    }
    if (repeat) {
      setTrackIndex(0);
      setIsPlaying(true);
      return;
    }
    setIsPlaying(false);
  }

  function previous() {
    if (trackIndex > 0) {
      setTrackIndex((index) => index - 1);
      setIsPlaying(true);
    }
  }

  function seek(time: number) {
    if (audioRef.current) audioRef.current.currentTime = time;
    setCurrentTime(time);
  }

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track?.audioUrl) return;
    if (audio.dataset.src !== track.audioUrl) {
      audio.src = track.audioUrl;
      audio.dataset.src = track.audioUrl;
    }
    if (isPlaying) {
      void audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [isPlaying, track?.audioUrl, trackIndex]);

  return (
    <PlayerContext.Provider
      value={{
        album,
        trackIndex,
        isPlaying,
        currentTime,
        duration,
        volume,
        shuffle,
        repeat,
        playAlbum,
        toggle,
        next,
        previous,
        seek,
        setVolume: setVolumeState,
        toggleShuffle: () => setShuffle((value) => !value),
        toggleRepeat: () => setRepeat((value) => !value),
      }}
    >
      <audio
        ref={audioRef}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)}
        onEnded={next}
      />
      {children}
    </PlayerContext.Provider>
  );
}
