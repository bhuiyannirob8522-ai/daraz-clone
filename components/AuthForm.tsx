"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

// Shared login/signup form (ECC frontend-patterns: composition + controlled
// form with validation). `mode` switches endpoint and fields.
export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSignup = mode === "signup";

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrorMessage("");
    if (isSignup && password.length < 8) {
      setErrorMessage("Password must be at least 8 characters.");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isSignup ? { name, email, password } : { email, password }),
      });
      const body = await response.json();
      if (!response.ok) {
        setErrorMessage(body.error?.message ?? "Something went wrong.");
        return;
      }
      const nextPath = searchParams.get("next");
      const destination =
        nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : body.data?.role === "ADMIN"
            ? "/admin"
            : "/account";
      window.location.href = destination;
    } catch {
      setErrorMessage("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClassName =
    "w-full rounded border px-3 py-2 outline-none focus:border-[#f85606]";

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-md space-y-4 rounded bg-white p-6 shadow-sm"
    >
      <h1 className="text-2xl font-bold">
        {isSignup ? "Create your account" : "Welcome back"}
      </h1>
      {errorMessage && (
        <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p>
      )}
      {isSignup && (
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Full name</span>
          <input
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={inputClassName}
            placeholder="Your name"
          />
        </label>
      )}
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Email</span>
        <input
          required
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={inputClassName}
          placeholder="you@example.com"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Password</span>
        <input
          required
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={inputClassName}
          placeholder={isSignup ? "At least 8 characters" : "Your password"}
        />
      </label>
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded bg-[#f85606] py-2.5 font-bold text-white disabled:opacity-50"
      >
        {isSubmitting ? "Please wait…" : isSignup ? "Sign Up" : "Login"}
      </button>
      <p className="text-center text-sm text-gray-600">
        {isSignup ? (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[#f85606]">Login</Link>
          </>
        ) : (
          <>
            New here?{" "}
            <Link href="/signup" className="font-semibold text-[#f85606]">Sign Up</Link>
          </>
        )}
      </p>
    </form>
  );
}
