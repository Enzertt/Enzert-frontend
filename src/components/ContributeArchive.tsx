"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  FileArchive,
  Home,
  Library,
  Upload,
} from "lucide-react";
import { submitContribution } from "@/lib/api";
import MobileMenu from "@/components/MobileMenu";

export default function ContributeArchive() {
  const [submissionType, setSubmissionType] = useState("song");
  const [title, setTitle] = useState("");
  const [artistOrigin, setArtistOrigin] = useState("");
  const [scaleQenet, setScaleQenet] = useState("Tizita (Nostalgia)");
  const [historicalContext, setHistoricalContext] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    setIsSubmitting(true);
    const formData = new FormData();
    formData.append("submissionType", submissionType);
    formData.append("title", title);
    formData.append("artistOrigin", artistOrigin);
    formData.append("scaleQenet", scaleQenet);
    formData.append("historicalContext", historicalContext);
    if (file) formData.append("file", file);

    try {
      await submitContribution(formData);
      setStatus("Contribution submitted for curator review.");
      setTitle("");
      setArtistOrigin("");
      setHistoricalContext("");
      setFile(null);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Submission failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(155deg,#32251f_0%,#3d1d10_48%,#21130d_100%)] pb-24 text-[#ead4c8]">
      <header className="flex items-center justify-between border-b border-[#d7b5a0]/20 px-5 py-4 sm:px-8">
        <Link href="/" aria-label="Enzert home" className="block">
          <img
            src="/logo.png"
            alt="Enzert"
            className="h-12 w-12 object-contain"
          />
        </Link>
        <MobileMenu />
      </header>
      <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
        <section className="text-center">
          <h1 className="font-serif text-4xl font-semibold text-[#efc0aa] sm:text-5xl">
            Contribute to the
            <br />
            Archive
          </h1>
          <p className="mx-auto mt-5 max-w-2xl font-serif text-lg leading-relaxed text-[#d5ae9e]">
            Help us preserve the sounds and stories of Ethiopia for future
            generations. Your contribution ensures our cultural heritage remains
            accessible and alive.
          </p>
        </section>

        <form
          onSubmit={handleSubmit}
          className="mt-12 border border-[#d7b5a0]/25 bg-[#211d1b] p-6 sm:p-8"
        >
          <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d09f8a]">
            Submission type
          </label>
          <div className="mt-3 grid grid-cols-3 gap-1 bg-[#332d2a] p-1">
            {["song", "album", "story"].map((type) => (
              <button
                type="button"
                key={type}
                onClick={() => setSubmissionType(type)}
                className={`py-3 text-xs font-semibold capitalize ${submissionType === type ? "bg-[#70402d] text-[#efc0aa]" : "text-[#b98d7a]"}`}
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
          <label className="mt-6 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d09f8a]">
            Upload folio / artwork
            <input
              type="file"
              accept="audio/*,image/*,.pdf"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              className="sr-only"
            />
            <span className="mt-3 flex min-h-28 cursor-pointer flex-col items-center justify-center border border-dashed border-[#d7b5a0]/35 bg-[#171311] px-5 text-center text-sm text-[#b98d7a] transition hover:border-[#efc0aa]">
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
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-8 w-full bg-[#70402d] py-4 font-serif text-lg text-[#efc0aa] transition hover:bg-[#8a4930] disabled:opacity-50"
          >
            {isSubmitting ? "Submitting..." : "Submit to Curators"}
          </button>
        </form>

        <section className="mt-8 border border-[#d7b5a0]/20 bg-[#3a180b] p-6 sm:p-8">
          <h2 className="font-serif text-2xl text-[#efc0aa]">Our Standards</h2>
          <ul className="mt-5 space-y-4 font-serif text-sm leading-relaxed text-[#e0c0b0]">
            <li>◉ Historical accuracy is prioritized over digital fidelity.</li>
            <li>◉ Metadata including region and date are highly valued.</li>
            <li>◉ Contributions are reviewed by the Heritage Board.</li>
          </ul>
        </section>
        <section className="relative mt-8 min-h-72 overflow-hidden border border-[#d7b5a0]/20 bg-[#211d1b] p-6">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_#6d4534_0%,_#211d1b_70%)] opacity-40" />
          <div className="relative flex h-full min-h-60 flex-col justify-end">
            <p className="font-serif text-xs uppercase tracking-[0.2em] text-[#efc0aa]">
              Example manuscript
            </p>
            <p className="font-serif text-sm italic text-[#c99b86]">
              Historical folio fragment
            </p>
          </div>
        </section>
      </div>
      <nav className="fixed bottom-0 left-0 right-0 z-20 grid grid-cols-4 border-t border-[#d7b5a0]/20 bg-[#171311]/95 py-3 text-center text-[9px] uppercase tracking-[0.1em] text-[#c99b86] backdrop-blur md:hidden">
        <Link href="/">
          <Home size={17} className="mx-auto" />
          <span className="mt-1 block">Home</span>
        </Link>
        <Link href="/#featured">
          <BookOpen size={17} className="mx-auto" />
          <span className="mt-1 block">Stories</span>
        </Link>
        <Link href="/archive">
          <Library size={17} className="mx-auto" />
          <span className="mt-1 block">Archive</span>
        </Link>
        <Link href="/contribute" className="text-[#efc0aa]">
          <FileArchive size={17} className="mx-auto" />
          <span className="mt-1 block">Playing</span>
        </Link>
      </nav>
    </main>
  );
}
