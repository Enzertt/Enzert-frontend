"use client";

import { DragEvent, FormEvent, useState } from "react";
import { CheckCircle2, Upload } from "lucide-react";
import { submitContribution } from "@/lib/api";

export default function ContributeArchive() {
  const [submissionType, setSubmissionType] = useState("song");
  const [title, setTitle] = useState("");
  const [artistOrigin, setArtistOrigin] = useState("");
  const [scaleQenet, setScaleQenet] = useState("Tizita (Nostalgia)");
  const [historicalContext, setHistoricalContext] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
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
    if (file) formData.append("file", file);

    try {
      await submitContribution(formData);
      setStatus(nextStatus === "draft" ? "Draft saved." : "Contribution submitted for curator review.");
      if (nextStatus === "pending") {
        setTitle("");
        setArtistOrigin("");
        setHistoricalContext("");
        setFile(null);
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
          <label className="mt-6 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d09f8a]">
            Scale / Qenet
            <select
              value={scaleQenet}
              onChange={(event) => setScaleQenet(event.target.value)}
              className="mt-3 w-full border border-[#d7b5a0]/25 bg-[#120e0c] px-4 py-3 text-sm normal-case tracking-normal text-[#ead4c8] outline-none"
            >
              <option>Tizita (Nostalgia)</option>
              <option>Bati</option>
              <option>Ambassel</option>
              <option>Anchi-Hoye</option>
              <option>Not known</option>
            </select>
          </label>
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
              setFile(event.dataTransfer.files?.[0] ?? null);
            }}
          >
            Upload folio / artwork
            <input
              type="file"
              accept="audio/*,image/*,.pdf"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              className="sr-only"
            />
            <span
              className={`mt-3 flex min-h-28 cursor-pointer flex-col items-center justify-center border border-dashed bg-[#171311] px-5 text-center text-sm text-[#b98d7a] transition hover:border-[#d7b5a0] ${isDragging ? "border-[#d7b5a0]" : "border-[#d7b5a0]/35"}`}
            >
              <Upload size={24} className="mb-2 text-[#c98f72]" />
              {file
                ? file.name
                : "Click to select or drag and drop parchment scans"}
              <small className="mt-2 text-[9px] uppercase tracking-[0.12em] text-[#72594d]">
                PDF, JPG, or WAV up to 50MB
              </small>
            </span>
          </label>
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
