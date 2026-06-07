"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Mail, Phone, Shield, Users, Zap } from "lucide-react";

const ORANGE = "#f26722";
const DEMO_EMAIL = "rivaraerp@gmail.com";
const DEMO_PHONE = "8885246647";
const DEMO_PHONE_TEL = "+918885246647";

const valueProps = [
  { icon: Zap, text: "Custom tailored walkthrough of every module" },
  { icon: Users, text: "Pricing overview built around your school size" },
  { icon: Calendar, text: "Migration strategy & onboarding timeline" },
  { icon: Shield, text: "Security & compliance deep-dive" },
];

export default function BookDemoPage() {
  return (
    <div className="flex min-h-screen flex-col font-sans antialiased lg:flex-row">
      <div className="relative flex flex-col justify-between overflow-hidden bg-[#020617] px-8 py-10 lg:w-[42%] lg:min-h-screen lg:px-12 lg:py-14">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-[100px]"
          style={{ background: "radial-gradient(circle, rgba(242,103,34,0.28) 0%, transparent 70%)" }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-56 w-56 rounded-full blur-[80px]"
          style={{ background: "radial-gradient(circle, rgba(242,103,34,0.12) 0%, transparent 70%)" }}
        />

        <div className="relative z-10 flex flex-col gap-12">
          <Link href="/" className="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight text-white">
            Rivara<span style={{ color: ORANGE }}>.</span>
          </Link>

          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <p className="mb-3 text-[11px] font-bold uppercase tracking-widest" style={{ color: ORANGE }}>
                Book a Demo
              </p>
              <h1 className="text-3xl font-black leading-tight tracking-tight text-white lg:text-4xl">
                See Rivara
                <br />
                in action.
              </h1>
              <p className="mt-4 max-w-xs text-base leading-relaxed text-slate-400">
                Schedule a live walkthrough tailored to your school. Our team will show you how Rivara
                unifies your campus operations.
              </p>
            </motion.div>
          </div>

          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}
            className="flex flex-col gap-4"
          >
            {valueProps.map(({ icon: Icon, text }, i) => (
              <motion.div
                key={i}
                variants={{
                  hidden: { opacity: 0, x: -16 },
                  visible: { opacity: 1, x: 0, transition: { duration: 0.45, ease: "easeOut" } },
                }}
                className="flex items-start gap-4"
              >
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                  style={{ background: "rgba(242,103,34,0.15)", border: "1px solid rgba(242,103,34,0.2)" }}
                >
                  <Icon className="h-4 w-4 text-orange-500" />
                </div>
                <p className="pt-1.5 text-sm leading-snug text-slate-300">{text}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="relative z-10 mt-10 text-[11px] text-slate-600 lg:mt-0"
        >
          © {new Date().getFullYear()} Rivara Developers
        </motion.p>
      </div>

      <div className="flex flex-1 items-center justify-center bg-slate-50 px-6 py-14 lg:px-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to home
          </Link>

          <div
            className="rounded-3xl bg-white px-8 py-10"
            style={{ boxShadow: "0 24px 60px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.04)" }}
          >
            <h2 className="text-2xl font-black tracking-tight text-slate-900">Contact us to book</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              To schedule your demo, reach out directly. Share your school name, approximate student
              count, and preferred time — we&apos;ll confirm a slot with you shortly.
            </p>

            <div className="mt-8 space-y-4">
              <a
                href={`mailto:${DEMO_EMAIL}?subject=${encodeURIComponent("Rivara Demo Request")}`}
                className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 transition-colors hover:border-orange-200 hover:bg-orange-50/50"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                  <Mail className="h-5 w-5" aria-hidden />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Email</p>
                  <p className="truncate font-bold text-slate-900">{DEMO_EMAIL}</p>
                </div>
              </a>

              <a
                href={`tel:${DEMO_PHONE_TEL}`}
                className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 transition-colors hover:border-orange-200 hover:bg-orange-50/50"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                  <Phone className="h-5 w-5" aria-hidden />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Phone</p>
                  <p className="font-bold text-slate-900">{DEMO_PHONE}</p>
                </div>
              </a>
            </div>

            <p className="mt-8 text-center text-xs leading-relaxed text-slate-400">
              Prefer email? Include your role, school name, and how many students you serve.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
