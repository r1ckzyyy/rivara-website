"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2, Lock, Mail, Shield } from "lucide-react";
import { getActiveUser, loginWithCredentials, persistActiveUser } from "@/lib/auth/api";

const ORANGE = "#f26722";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getActiveUser()) {
      router.replace("/dashboard");
    }
  }, [router]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    const result = await loginWithCredentials({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    persistActiveUser(result.user);
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">
      <motion.aside
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative hidden overflow-hidden bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 px-12 py-16 lg:flex lg:flex-col lg:justify-between"
      >
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-orange-500/20 blur-[80px]" />
        <Link href="/" className="relative z-10 text-2xl font-extrabold tracking-tight text-white">
          Rivara<span className="text-orange-500">.</span>
        </Link>
        <blockquote className="relative z-10 max-w-md">
          <p className="text-3xl font-black leading-snug tracking-tight text-white">
            Data-Driven Leadership starts with connected campuses.
          </p>
          <footer className="mt-6 text-sm font-semibold text-slate-400">
            Staff &amp; administration portal
          </footer>
        </blockquote>
        <p className="relative z-10 text-xs text-slate-500">
          © {new Date().getFullYear()} Rivara Developers
        </p>
      </motion.aside>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut", delay: 0.08 }}
        className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16"
      >
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 lg:hidden"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to home
        </Link>

        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
            <Shield className="h-6 w-6" aria-hidden />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900">Staff Login</h1>
          <p className="mt-2 text-slate-500">
            Sign in for administrators, coordinators, and teachers.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-xs font-black uppercase tracking-widest text-slate-400">
                Work Email
              </label>
              <div className="flex items-center rounded-xl border border-slate-200 bg-white px-4 shadow-sm focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-500/15">
                <Mail className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border-0 bg-transparent px-3 py-3.5 text-slate-900 outline-none"
                  placeholder="you@school.edu"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-xs font-black uppercase tracking-widest text-slate-400">
                Password
              </label>
              <div className="flex items-center rounded-xl border border-slate-200 bg-white px-4 shadow-sm focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-500/15">
                <Lock className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border-0 bg-transparent px-3 py-3.5 text-slate-900 outline-none"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl py-4 text-sm font-bold text-white transition-opacity disabled:opacity-60"
              style={{
                background: `linear-gradient(135deg, ${ORANGE}, #ea580c)`,
                boxShadow: "0 8px 28px rgba(242,103,34,0.35)",
              }}
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : null}
              {loading ? "Authenticating…" : "Authenticate & Enter Dashboard"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            Parent or guardian?{" "}
            <Link href="/parent/login" className="font-bold text-orange-600 hover:text-orange-700">
              Parent Login
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
