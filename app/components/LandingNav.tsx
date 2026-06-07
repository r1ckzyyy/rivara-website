"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

const SCROLL_THRESHOLD = 64;

export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > SCROLL_THRESHOLD);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={false}
      animate={{
        backgroundColor: scrolled ? "rgba(255,255,255,0.82)" : "rgba(255,255,255,0)",
        borderBottomColor: scrolled ? "rgba(226,232,240,0.85)" : "rgba(226,232,240,0)",
        boxShadow: scrolled
          ? "0 4px 24px -8px rgba(15,23,42,0.08)"
          : "0 0 0 rgba(0,0,0,0)",
      }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50 border-b backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
        <Link
          href="/"
          className="shrink-0 text-lg font-extrabold tracking-tight text-slate-900 transition-opacity hover:opacity-70 sm:text-xl"
        >
          Rivara<span className="text-orange-500">.</span>
        </Link>

        <nav
          className="flex shrink-0 items-center gap-1.5 sm:gap-3"
          aria-label="Account login"
        >
          <Link
            href="/parent/login"
            className="rounded-full px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:px-4 sm:py-2 sm:text-sm"
          >
            <span className="sm:hidden">Parent</span>
            <span className="hidden sm:inline">Parent Login</span>
          </Link>
          <Link
            href="/admin/login"
            className="rounded-full border border-slate-200/90 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm transition-all hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700 sm:px-4 sm:py-2 sm:text-sm"
          >
            <span className="sm:hidden">Staff</span>
            <span className="hidden sm:inline">Staff Login</span>
          </Link>
        </nav>
      </div>
    </motion.header>
  );
}
