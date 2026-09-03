"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { recordAlbumPlay } from "@/lib/api";
import { Track } from "@/types/album";
import {
  ChevronDown,
  FileAudio,
  ListMusic,
  Pause,
  Play,
  Radio,
  Repeat,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";

type PlayerAlbum = {
  _id: string;
  title: string;
  artist: string;
  coverImage: string;
  tracks: Track[];
};

export default function AlbumPlayer({ album }: { album: PlayerAlbum }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const hasRecordedPlay = useRef(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isShuffleOn, setIsShuffleOn] = useState(false);
  const [isRepeatOn, setIsRepeatOn] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);

  const currentTrack = album.tracks[currentTrackIndex];

  function recordPlay() {
    if (hasRecordedPlay.current) return;
    hasRecordedPlay.current = true;
    void recordAlbumPlay(album._id);
  }

  function togglePlay() {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }
    void audioRef.current.play();
    setIsPlaying(true);
    recordPlay();
  }

  function nextTrack() {
    if (isShuffleOn && album.tracks.length > 1) {
      let nextIndex = currentTrackIndex;
      while (nextIndex === currentTrackIndex) {
        nextIndex = Math.floor(Math.random() * album.tracks.length);
      }
      setCurrentTrackIndex(nextIndex);
      setIsPlaying(true);
      return;
    }

    if (currentTrackIndex < album.tracks.length - 1) {
      setCurrentTrackIndex((index) => index + 1);
      setIsPlaying(true);
    } else if (isRepeatOn) {
      setCurrentTrackIndex(0);
      setIsPlaying(true);
    }
  }

  function previousTrack() {
    if (currentTrackIndex > 0) {
      setCurrentTrackIndex((index) => index - 1);
      setIsPlaying(true);
    }
  }

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.load();
    if (isPlaying) void audioRef.current.play();
  }, [currentTrackIndex, isPlaying]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  function handleEnded() {
    if (isRepeatOn && currentTrackIndex === album.tracks.length - 1) {
      setCurrentTrackIndex(0);
      setIsPlaying(true);
      return;
    }
    nextTrack();
  }

  function formatTime(time: number) {
    if (!time) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  }

  if (!album.tracks?.length) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#21130d] px-6 text-[#f3e5c8]">
        <p>No tracks available for this album.</p>
      </main>
    );
  }

  const progress = duration ? (currentTime / duration) * 100 : 0;

  return (
    <main className="min-h-screen bg-[linear-gradient(155deg,#32251f_0%,#572c18_48%,#21130d_100%)] pb-24 text-[#f3e5c8]">
      <audio
        ref={audioRef}
        onTimeUpdate={(event) =>
          setCurrentTime(event.currentTarget.currentTime)
        }
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onEnded={handleEnded}
      >
        <source src={currentTrack.audioUrl} type="audio/mpeg" />
      </audio>

      <header className="flex items-center justify-between px-5 py-5 text-[#f5e9d1]">
        <Link
          href="/"
          aria-label="Back to home"
          className="text-[#d9bca6] transition hover:text-[#f5e9d1]"
        >
          <ChevronDown size={24} strokeWidth={1.8} />
        </Link>
        <h1 className="font-serif text-2xl font-semibold">Now Playing</h1>
        <Link
          href={`/archive/${album._id}`}
          aria-label="Open album dossier"
          className="text-[#d9bca6] transition hover:text-[#f5e9d1]"
        >
          <FileAudio size={21} strokeWidth={1.8} />
        </Link>
      </header>

      <div className="mx-auto flex w-full max-w-md flex-col items-center px-5 pt-10">
        <div className="flex h-48 w-48 items-center justify-center border-[10px] border-[#17110e] bg-black shadow-2xl sm:h-56 sm:w-56">
          <img
            src={album.coverImage}
            alt={album.title}
            className="h-full w-full object-cover opacity-90"
          />
        </div>

        <h2 className="mt-8 text-center font-serif text-3xl font-semibold sm:text-4xl">
          {currentTrack.title}
        </h2>
        <p className="mt-1 font-serif text-lg italic text-[#d9bca6]">
          {album.artist}
        </p>

        <Link
          href={`/archive/${album._id}`}
          className="mt-7 inline-flex items-center gap-2 rounded-full border border-[#9a5630] bg-[#3d1d10]/80 px-7 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#f3e5c8] transition hover:bg-[#6a351d]"
        >
          <Radio size={15} /> View full dossier
        </Link>

        <div className="mt-8 w-full">
          <input
            aria-label="Seek through track"
            type="range"
            min="0"
            max={duration || 0}
            value={currentTime}
            onChange={(event) => {
              const nextTime = Number(event.target.value);
              setCurrentTime(nextTime);
              if (audioRef.current) audioRef.current.currentTime = nextTime;
            }}
            className="h-1 w-full accent-[#f5e9d1]"
            style={{
              background: `linear-gradient(to right,#f5e9d1 ${progress}%,#79513b ${progress}%)`,
            }}
          />
          <div className="mt-1 flex justify-between text-xs text-[#c9a993]">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <div className="mt-8 flex w-full items-center justify-between text-2xl text-[#f5e9d1]">
          <button
            type="button"
            onClick={() => setIsShuffleOn((value) => !value)}
            aria-label="Toggle shuffle"
            className={isShuffleOn ? "text-[#efb99c]" : "text-[#c6a690]"}
          >
            <Shuffle size={20} strokeWidth={1.8} />
          </button>
          <button
            type="button"
            onClick={previousTrack}
            aria-label="Previous track"
          >
            <SkipBack size={26} strokeWidth={1.8} />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f8edcf] text-[#24140d] shadow-lg transition hover:scale-105"
          >
            {isPlaying ? (
              <Pause size={27} fill="currentColor" />
            ) : (
              <Play size={27} fill="currentColor" />
            )}
          </button>
          <button type="button" onClick={nextTrack} aria-label="Next track">
            <SkipForward size={26} strokeWidth={1.8} />
          </button>
          <button
            type="button"
            onClick={() => setIsRepeatOn((value) => !value)}
            aria-label="Toggle repeat"
            className={isRepeatOn ? "text-[#efb99c]" : "text-[#c6a690]"}
          >
            <Repeat size={20} strokeWidth={1.8} />
          </button>
        </div>

        <div className="mt-10 flex w-full items-center gap-3 text-[#d9bca6]">
          {volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
          <input
            aria-label="Volume"
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
            className="h-1 flex-1 accent-[#f5e9d1]"
          />
          <span className="sr-only">Volume control</span>
        </div>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-20 grid grid-cols-3 border-t border-[#ad7759]/20 bg-[#171311]/95 py-3 text-center text-[10px] uppercase tracking-[0.12em] text-[#c9a993] backdrop-blur md:hidden">
        <Link href="/archive">
          <ListMusic size={18} className="mx-auto" />
          <span className="mt-1 block">Library</span>
        </Link>
        <span className="text-[#f3e5c8]">
          <Radio size={18} className="mx-auto" />
          <span className="mt-1 block">Playing</span>
        </span>
        <Link href="/#archive">
          <Search size={18} className="mx-auto" />
          <span className="mt-1 block">Search</span>
        </Link>
      </nav>
    </main>
  );
}
