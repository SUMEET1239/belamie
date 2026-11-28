"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, CheckCircle2 } from "lucide-react";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API_URL}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to process request");
      }

      setMessage(data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf7f4] px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/login"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#9b6269]"
        >
          <ArrowLeft size={16} />
          Back to login
        </Link>

        <div className="rounded-3xl border border-[#eee5e0] bg-white p-6 shadow-sm sm:p-10">
          <Link href="/" className="block text-center">
            <span className="font-serif text-4xl tracking-tight">
              Bealme<span className="text-[#b77c82]">.</span>
            </span>
          </Link>

          <div className="mb-8 mt-8 text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#f5e9e9] text-[#9b6269]">
              <Mail size={25} />
            </div>
            <h1 className="font-serif text-3xl">Forgot Password?</h1>
            <p className="mt-2 text-sm leading-6 text-gray-500">
              Enter your registered email address. We'll send you a secure
              password recovery link.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Email Address
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                className="w-full rounded-xl border border-[#e9dfda] px-4 py-3 text-sm outline-none focus:border-[#b77c82]"
              />
            </div>

            {message && (
              <div className="flex gap-2 rounded-xl bg-green-50 p-3 text-sm leading-6 text-green-700">
                <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                {message}
              </div>
            )}

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#9b6269] py-3.5 text-sm font-medium text-white hover:bg-[#815057] disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send Recovery Link"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-gray-500">
            Remember your password?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#9b6269] hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
