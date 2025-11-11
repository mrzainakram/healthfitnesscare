"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

export default function Home() {
  const router = useRouter();
  const { token } = useAuth();

  useEffect(() => {
    if (token) {
      router.replace("/dashboard");
    }
  }, [token, router]);

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-6 py-24">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.25),_transparent_65%)]" />
      <div className="max-w-3xl space-y-8 text-center">
        <span className="rounded-full bg-slate-900/60 px-4 py-1 text-sm font-medium text-cyan-300 ring-1 ring-cyan-300/40">
          AI-Based Health & Fitness Tracker
        </span>
        <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl">
          Transform your wellness routine with real-time insights
        </h1>
        <p className="text-lg text-slate-300 sm:text-xl">
          Log meals, workouts, and sleep. Let our AI craft personal recommendations,
          visualize your progress live, and stay on track with automated reports and reminders.
        </p>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/register"
            className="w-full rounded-lg border border-transparent bg-cyan-400 px-6 py-3 text-base font-semibold text-slate-950 shadow-lg shadow-cyan-400/40 transition hover:bg-cyan-300 sm:w-auto"
          >
            Create your free account
          </Link>
          <Link
            href="/login"
            className="w-full rounded-lg border border-cyan-400/50 px-6 py-3 text-base font-semibold text-cyan-200 transition hover:bg-white/5 sm:w-auto"
          >
            Sign in to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
