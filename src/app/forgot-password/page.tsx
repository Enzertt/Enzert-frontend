"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { requestPasswordReset } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [resetUrl, setResetUrl] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setResetUrl("");
    setIsLoading(true);

    try {
      const data = await requestPasswordReset(email);
      setMessage(data.message);
      if (data.resetUrl) setResetUrl(data.resetUrl);
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : "Request failed");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center px-4 py-12"
      style={{
        backgroundImage:
          "linear-gradient(to bottom right, #161311 0%, #2E1508 41%, #4A2C1D 82%, #231F1D 100%)",
      }}
    >
      <div className="flex w-full max-w-md flex-col gap-6 rounded-2xl border border-white/10 bg-[#1F1B19] p-8 shadow-2xl">
        <h1 className="text-2xl font-semibold text-[#E6D6CF]">Reset password</h1>
        <p className="text-sm text-gray-400">
          Enter the email on your account. This environment shows the reset link here because email delivery is not configured.
        </p>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email"
            className="w-full rounded-lg border border-white/10 bg-white/5 p-3 text-white outline-none"
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
          {message && <p className="text-sm text-[#E6D6CF]">{message}</p>}
          {resetUrl && (
            <Link href={resetUrl} className="text-sm text-[#C8A89C] underline">
              Open reset link
            </Link>
          )}
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-lg bg-gradient-to-r from-[#46291B] to-[#5A3B29] py-3 text-white"
          >
            {isLoading ? "Preparing link..." : "Create reset link"}
          </button>
        </form>
        <Link href="/login" className="text-xs text-[#C8A89C] hover:underline">
          Back to login
        </Link>
      </div>
    </div>
  );
}
