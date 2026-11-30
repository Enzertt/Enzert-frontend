"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { resetPassword } from "@/lib/api";

function ResetForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      await resetPassword(token, password);
      router.push("/login");
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : "Reset failed");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      {!token && <p className="text-sm text-red-400">This reset link is missing a token.</p>}
      <input
        type="password"
        required
        minLength={6}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="New password"
        className="w-full rounded-lg border border-white/10 bg-white/5 p-3 text-white outline-none"
      />
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button
        type="submit"
        disabled={isLoading || !token}
        className="rounded-lg bg-gradient-to-r from-[#46291B] to-[#5A3B29] py-3 text-white disabled:opacity-50"
      >
        {isLoading ? "Saving..." : "Update password"}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center px-4 py-12"
      style={{
        backgroundImage:
          "linear-gradient(to bottom right, #161311 0%, #2E1508 41%, #4A2C1D 82%, #231F1D 100%)",
      }}
    >
      <div className="flex w-full max-w-md flex-col gap-6 rounded-2xl border border-white/10 bg-[#1F1B19] p-8 shadow-2xl">
        <h1 className="text-2xl font-semibold text-[#E6D6CF]">Choose a new password</h1>
        <Suspense fallback={<p className="text-sm text-gray-400">Loading reset link...</p>}>
          <ResetForm />
        </Suspense>
        <Link href="/login" className="text-xs text-[#C8A89C] hover:underline">
          Back to login
        </Link>
      </div>
    </div>
  );
}
