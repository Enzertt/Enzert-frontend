"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { registerUser } from "@/lib/api";

export default function Signup() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const data = await registerUser(username, email, password);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      router.push("/");
    } catch (registrationError) {
      setError(
        registrationError instanceof Error
          ? registrationError.message
          : "Registration failed",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12 flex-col"
      style={{
        backgroundImage:
          "linear-gradient(to bottom right, #161311 0%, #2E1508 41%, #4A2C1D 82%, #231F1D 100%)",
      }}
    >
      <div className="mb-4">
        {" "}
        <img
          src="/logo.png"
          alt="Enzert Logo"
          className="h-30 w-30 object-contain"
        />
      </div>

      <div className="w-full max-w-md bg-[#1F1B19] border border-white/10 backdrop-blur-2xl rounded-2xl shadow-2xl p-8 flex flex-col items-center gap-6">
        {/* title\  */}
        <h2 className="text-2xl font-semibold text-[#E6D6CF]">
          Create an Account
        </h2>

        <p className="text-sm text-gray-400 text-center">
          Join us to start your music journey
        </p>

        {/* Form */}

        <form
          className="w-full flex flex-col gap-4 mt-2"
          onSubmit={handleSubmit}
        >
          {/* name */}
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-300">Full Name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
              className="w-full bg-white/5 border border-white/10 text-white p-3 rounded-lg outline-none focus:border-[#5A3B29] transition"
            />
          </div>
          {/* Email */}
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-300">Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="w-full bg-white/5 border border-white/10 text-white p-3 rounded-lg outline-none focus:border-[#5A3B29] transition"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-300">Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={6}
              required
              className="w-full bg-white/5 border border-white/10 text-white p-3 rounded-lg outline-none focus:border-[#5A3B29] transition"
            />
          </div>

          {/* Forgot password */}
          <div className="flex justify-end">
            <button
              type="button"
              className="text-xs text-gray-400 hover:text-white transition"
            >
              Forgot password?
            </button>
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-lg bg-gradient-to-r from-[#46291B] to-[#5A3B29] text-white font-medium hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
          >
            {isLoading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        {/* Footer */}
        <p className="text-xs text-gray-500 mt-2">
          Do you already have an account?{" "}
          <Link href="/login" className="text-[#C8A89C] hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
