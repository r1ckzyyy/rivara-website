"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2, Lock, Phone, Users } from "lucide-react";
import { getActiveUser, loginWithCredentials, persistActiveUser } from "@/lib/auth/api";

const ORANGE = "#f26722";

export default function ParentLoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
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

    const normalizedPhone = phone.replace(/\D/g, "");

    const result = await loginWithCredentials({
      phone: normalizedPhone,
      password,
    });

    setLoading(false);

    if ("error" in result) {
      const emailFallback = await loginWithCredentials({
        email: phone.trim(),
        password,
      });
      if ("error" in emailFallback) {
        setError(result.error);
        return;
      }
      persistActiveUser(emailFallback.user);
      router.push("/dashboard");
      return;
    }

    persistActiveUser(result.user);
    router.push("/dashboard");
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="border-b border-slate-100 px-6 py-4">
        <div className="mx-auto flex max-w-md items-center justify-between">
          <Link href="/" className="text-lg font-extrabold tracking-tight text-slate-900">
            Rivara<span className="text-orange-500">.</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Home
          </Link>
        </div>
      </header>

      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-10"
      >
        <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
          <Users className="h-5 w-5" aria-hidden />
        </div>
        <h1 className="text-2xl font-black tracking-tight text-slate-900">Parent Login</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Access attendance, homework, and school updates for your child.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label htmlFor="phone" className="mb-2 block text-xs font-black uppercase tracking-widest text-slate-400">
              Registered Mobile Number
            </label>
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-4 focus-within:border-orange-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-orange-500/15">
              <Phone className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
              <input
                id="phone"
                type="tel"
                autoComplete="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border-0 bg-transparent px-3 py-3.5 text-slate-900 outline-none"
                placeholder="+91 98765 43210"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-xs font-black uppercase tracking-widest text-slate-400">
              Password
            </label>
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-4 focus-within:border-orange-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-orange-500/15">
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
            className="flex w-full items-center justify-center gap-2 rounded-xl py-4 text-sm font-bold text-white disabled:opacity-60"
            style={{
              background: `linear-gradient(135deg, ${ORANGE}, #ea580c)`,
              boxShadow: "0 8px 28px rgba(242,103,34,0.28)",
            }}
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : null}
            {loading ? "Signing in…" : "Access Parent Portal"}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-slate-500">
          School staff member?{" "}
          <Link href="/admin/login" className="font-bold text-orange-600 hover:text-orange-700">
            Staff Login
          </Link>
        </p>
      </motion.main>
    </div>
  );
}
