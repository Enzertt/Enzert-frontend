"use client";

import { DragEvent, FormEvent, useState } from "react";
import { CheckCircle2, Plus, Upload } from "lucide-react";
import BrownMenu from "@/components/BrownMenu";
import { submitContribution } from "@/lib/api";

const scales = [
  "Tizita (Nostalgia)",
  "Tizita minor",
  "Bati",
  "Bati minor",
  "Ambassel",
  "Anchi-Hoye",
  "Ge'ez",
  "Ezel",
  "Araray",
  "Major",
  "Natural minor",
  "Harmonic minor",
  "Melodic minor",
  "Major pentatonic",
  "Minor pentatonic",
  "Blues",
  "Dorian",
  "Mixolydian",
  "Not known",
];

type TrackDraft = { id: string; title: string; file: File | null };

function newTrack(): TrackDraft {
  return { id: crypto.randomUUID(), title: "", file: null };
}

function FileBox({
  label,
  hint,
  empty,
  accept,
  fileName,
  onFile,
}: {
  label: string;
  hint: string;
  empty: string;
  accept: string;
  fileName: string;
  onFile: (file: File | null) => void;
}) {
  const [isDragging, setIsDragging] = useState(false);

  return (
    <label
      className="mt-6 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d09f8a]"
      onDragOver={(event: DragEvent<HTMLLabelElement>) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(event: DragEvent<HTMLLabelElement>) => {
        event.preventDefault();
        setIsDragging(false);
        onFile(event.dataTransfer.files?.[0] ?? null);
      }}
    >
      {label}
      <input
        type="file"
        accept={accept}
        onChange={(event) => onFile(event.target.files?.[0] ?? null)}
        className="sr-only"
      />
      <span
        className={`mt-3 flex min-h-28 cursor-pointer flex-col items-center justify-center border border-dashed bg-[#171311] px-5 text-center text-sm normal-case tracking-normal text-[#b98d7a] transition hover:border-[#d7b5a0] ${isDragging ? "border-[#d7b5a0]" : "border-[#d7b5a0]/35"}`}
      >
        <Upload size={24} className="mb-2 text-[#c98f72]" />
        {fileName || empty}
        <small className="mt-2 text-[9px] uppercase tracking-[0.12em] text-[#72594d]">{hint}</small>
      </span>
    </label>
  );
}

export default function ContributeArchive() {
  const [submissionType, setSubmissionType] = useState("song");
  const [title, setTitle] = useState("");
  const [artistOrigin, setArtistOrigin] = useState("");
  const [scaleQenet, setScaleQenet] = useState("Tizita (Nostalgia)");
  const [historicalContext, setHistoricalContext] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [audio, setAudio] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [tracks, setTracks] = useState<TrackDraft[]>([newTrack()]);
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function send(nextStatus: "draft" | "pending") {
    setStatus("");
    setIsSubmitting(true);
    const formData = new FormData();
    formData.append("status", nextStatus);
    formData.append("submissionType", submissionType);
    formData.append("title", title);
    formData.append("artistOrigin", artistOrigin);
    formData.append("scaleQenet", scaleQenet);
    formData.append("historicalContext", historicalContext);
    if (nextStatus === "pending" && submissionType === "song" && !audio) {
      setStatus("Add the music file");
      setIsSubmitting(false);
      return;
    }
    if (
      nextStatus === "pending" &&
      submissionType === "album" &&
      (tracks.length === 0 || tracks.some((track) => !track.title.trim() || !track.file))
    ) {
      setStatus("Each track needs a title and a music file");
      setIsSubmitting(false);
      return;
    }

    if (submissionType === "story" && file) formData.append("file", file);
    if (submissionType === "song" && audio) formData.append("audio", audio);
    if (cover && submissionType !== "story") formData.append("cover", cover);
    if (submissionType === "album") {
      const ready = tracks.filter((track) => track.title.trim() && track.file);
      formData.append("trackTitles", JSON.stringify(ready.map((track) => track.title.trim())));
      ready.forEach((track) => {
        if (track.file) formData.append("tracks", track.file);
      });
    }

    try {
      await submitContribution(formData);
      setStatus(nextStatus === "draft" ? "Draft saved." : "Contribution submitted for curator review.");
      if (nextStatus === "pending") {
        setTitle("");
        setArtistOrigin("");
        setHistoricalContext("");
        setFile(null);
        setAudio(null);
        setCover(null);
        setTracks([newTrack()]);
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Submission failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send("pending");
  }

  return (
    <main className="px-4 pb-10 pt-6 text-[#ead4c8] md:px-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-bold text-[#ead4c8]">Contribute</h1>
        <p className="mt-1 text-sm text-[#c9a993]">
          Send a song, album, or oral history for the archive. A curator reviews it before it is published.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-lg bg-[#241812] p-5 sm:p-6"
        >
          <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d09f8a]">
            Submission type
          </label>
          <div className="mt-3 grid grid-cols-3 gap-1 rounded-full bg-[#120e0c] p-1">
            {["song", "album", "story"].map((type) => (
              <button
                type="button"
                key={type}
                onClick={() => setSubmissionType(type)}
                className={`rounded-full py-2 text-sm capitalize ${submissionType === type ? "bg-[#70402d] text-[#ead4c8]" : "text-[#c9a993]"}`}
              >
                {type}
              </button>
            ))}
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d09f8a]">
              Title
              <input
                required
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Tizita"
                className="mt-3 w-full border border-[#d7b5a0]/25 bg-[#120e0c] px-4 py-3 text-sm normal-case tracking-normal text-[#ead4c8] outline-none placeholder:text-[#72594d]"
              />
            </label>
            <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d09f8a]">
              Artist / origin
              <input
                required
                value={artistOrigin}
                onChange={(event) => setArtistOrigin(event.target.value)}
                placeholder="e.g. Mahmoud Ahmed"
                className="mt-3 w-full border border-[#d7b5a0]/25 bg-[#120e0c] px-4 py-3 text-sm normal-case tracking-normal text-[#ead4c8] outline-none placeholder:text-[#72594d]"
              />
            </label>
          </div>
          <div className="mt-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d09f8a]">
            Scale / Qenet
            <BrownMenu
              label="Scale / Qenet"
              value={scaleQenet}
              options={scales}
              onChange={setScaleQenet}
              variant="field"
            />
          </div>
          <label className="mt-6 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d09f8a]">
            Historical context
            <textarea
              required
              value={historicalContext}
              onChange={(event) => setHistoricalContext(event.target.value)}
              placeholder="Describe the significance, era, or cultural story behind this contribution..."
              rows={6}
              className="mt-3 w-full resize-y border border-[#d7b5a0]/25 bg-[#120e0c] px-4 py-3 text-sm normal-case tracking-normal text-[#ead4c8] outline-none placeholder:text-[#72594d]"
            />
          </label>
          {submissionType === "story" ? (
            <FileBox
              label="Oral history file"
              hint="PDF, image, or audio, up to 50MB"
              empty="Add the recording or scan"
              accept="audio/*,image/*,.pdf"
              fileName={file?.name || ""}
              onFile={setFile}
            />
          ) : (
            <>
              <FileBox
                label={submissionType === "song" ? "Music" : "Cover"}
                hint={submissionType === "song" ? "MP3, WAV, or another audio file, up to 50MB" : "JPG or PNG, optional"}
                empty={submissionType === "song" ? "Add the song" : "Add a cover image"}
                accept={submissionType === "song" ? "audio/*" : "image/*"}
                fileName={(submissionType === "song" ? audio : cover)?.name || ""}
                onFile={submissionType === "song" ? setAudio : setCover}
              />
              {submissionType === "song" && (
                <FileBox
                  label="Cover"
                  hint="JPG or PNG, optional"
                  empty="Add a cover image"
                  accept="image/*"
                  fileName={cover?.name || ""}
                  onFile={setCover}
                />
              )}
              {submissionType === "album" && (
                <div className="mt-6">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d09f8a]">Tracks</p>
                  <div className="mt-3 space-y-3">
                    {tracks.map((track, index) => (
                      <div key={track.id} className="border border-[#d7b5a0]/20 bg-[#171311] p-4">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c9a993]">
                            Track {index + 1}
                          </p>
                          {tracks.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setTracks((current) => current.filter((item) => item.id !== track.id))}
                              className="text-xs text-[#c9a993]"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <label className="mt-4 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d09f8a]">
                          Title
                          <input
                            value={track.title}
                            onChange={(event) =>
                              setTracks((current) =>
                                current.map((item) =>
                                  item.id === track.id ? { ...item, title: event.target.value } : item,
                                ),
                              )
                            }
                            placeholder="Track title"
                            className="mt-2 w-full border border-[#d7b5a0]/25 bg-[#120e0c] px-4 py-3 text-sm normal-case tracking-normal text-[#ead4c8] outline-none placeholder:text-[#72594d]"
                          />
                        </label>
                        <label className="mt-4 block cursor-pointer text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d09f8a]">
                          Audio
                          <input
                            type="file"
                            accept="audio/*"
                            onChange={(event) => {
                              const nextFile = event.target.files?.[0] ?? null;
                              setTracks((current) =>
                                current.map((item) =>
                                  item.id === track.id ? { ...item, file: nextFile } : item,
                                ),
                              );
                            }}
                            className="sr-only"
                          />
                          <span className="mt-2 flex items-center justify-between border border-[#d7b5a0]/25 bg-[#120e0c] px-4 py-3 text-sm normal-case tracking-normal text-[#ead4c8]">
                            <span className={track.file ? "" : "text-[#72594d]"}>
                              {track.file ? track.file.name : "Choose an audio file"}
                            </span>
                            <span className="text-xs uppercase tracking-[0.12em] text-[#c98f72]">Browse</span>
                          </span>
                        </label>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setTracks((current) => [...current, newTrack()])}
                    className="mt-3 flex items-center gap-2 text-sm text-[#ead4c8]"
                  >
                    <Plus size={16} />
                    Add track
                  </button>
                </div>
              )}
            </>
          )}
          {status && (
            <p
              className={`mt-6 flex items-center gap-2 border p-4 text-sm ${status.includes("submitted") ? "border-[#7d9b70] text-[#b8d5a7]" : "border-[#a45f4c] text-[#efb19d]"}`}
            >
              {status.includes("submitted") && <CheckCircle2 size={16} />}
              {status}
            </p>
          )}
          <div className="mt-8 flex gap-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void send("draft")}
              className="flex-1 rounded-full border border-[#d7b5a0]/30 py-3 text-sm text-[#ead4c8] disabled:opacity-50"
            >
              Save draft
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 rounded-full bg-[#70402d] py-3 text-sm font-medium text-[#ead4c8] transition hover:bg-[#8a4930] disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : "Submit for review"}
            </button>
          </div>
        </form>
        <p className="mt-4 text-sm leading-relaxed text-[#c9a993]">
          Include the region and date when you know them. Everything stays pending until a curator publishes it.
        </p>
      </div>
    </main>
  );
}
