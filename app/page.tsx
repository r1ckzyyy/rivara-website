"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { LandingNav } from "./components/LandingNav";
import {
  ArrowRight, ShieldCheck, BellRing, MapPin,
  FileText, BarChart3, CalendarRange, Clock, Users, Smartphone,
  Fingerprint, CheckCircle2, Megaphone, Zap, Bus, BookOpen,
  TrendingUp, Lock,
} from "lucide-react";

/* ─────────────────────────────────────────────────────────────────
   DESIGN TOKENS
───────────────────────────────────────────────────────────────── */
const ORANGE = "#f26722";
const SHADOW_MD = "0 8px 30px rgba(0,0,0,0.07), 0 0 0 1px rgba(0,0,0,0.03)";
const SHADOW_LG = "0 20px 60px -10px rgba(0,0,0,0.10), 0 0 0 1px rgba(0,0,0,0.03)";
const SHADOW_XL = "0 32px 80px -12px rgba(0,0,0,0.14), 0 0 0 1px rgba(0,0,0,0.04)";

/* ─────────────────────────────────────────────────────────────────
   ANIMATION VARIANTS
───────────────────────────────────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" as const } },
};
const stagger = (delay = 0.09) => ({
  hidden: {},
  visible: { transition: { staggerChildren: delay } },
});

/* ─────────────────────────────────────────────────────────────────
   BENTO CARD WRAPPER
───────────────────────────────────────────────────────────────── */
function BentoCard({
  children, title, subtitle, dark, className,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  dark?: boolean;
  className?: string;
}) {
  return (
    <motion.div
      variants={fadeUp}
      whileHover={{ y: -6, transition: { type: "spring", stiffness: 300, damping: 20 } }}
      className={`group relative flex flex-col gap-5 overflow-hidden rounded-3xl p-7 ${dark ? "bg-slate-900 text-white" : "bg-white text-slate-900"} ${className ?? ""}`}
      style={{ boxShadow: dark ? "0 20px 60px -10px rgba(0,0,0,0.3)" : SHADOW_MD }}
    >
      <div>
        <p className={`mb-1 text-[10px] font-bold uppercase tracking-widest ${dark ? "text-slate-400" : "text-slate-400"}`}>
          {subtitle}
        </p>
        <h3 className={`text-lg font-extrabold tracking-tight ${dark ? "text-white" : "text-slate-900"}`}>
          {title}
        </h3>
      </div>
      <div className="flex-1 min-h-0">{children}</div>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   BENTO INNER SNIPPETS
───────────────────────────────────────────────────────────────── */
function MiniDonut({ pct = 92 }: { pct?: number }) {
  const r = 28, c = 2 * Math.PI * r;
  const grades = [
    ["Grade 10B", "81%", 81],
    ["Grade 11C", "97%", 97],
    ["Grade 12D", "88%", 88],
  ] as const;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <div className="relative shrink-0">
          <svg width="60" height="60" viewBox="0 0 68 68">
            <circle cx="34" cy="34" r={r} fill="none" stroke="#f1f5f9" strokeWidth="7" />
            <circle cx="34" cy="34" r={r} fill="none" stroke={ORANGE} strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={`${c * pct / 100} ${c * (1 - pct / 100)}`}
              transform="rotate(-90 34 34)"
              className="donut-arc"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-sm font-extrabold text-slate-900">{pct}%</span>
        </div>
        <div>
          <p className="text-sm font-bold text-slate-900">Present Today</p>
          <p className="text-xs text-slate-500">361 of 392 students</p>
          <div className="mt-1 flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-emerald-500" />
            <span className="text-[10px] font-semibold text-emerald-600">On track this term</span>
          </div>
        </div>
      </div>
      <div className="space-y-1.5">
        {grades.map(([n, p, v]) => (
          <div key={n}>
            <div className="flex justify-between text-[10px] mb-0.5">
              <span className="text-slate-400">{n}</span>
              <span className="font-bold text-slate-600">{p}</span>
            </div>
            <div className="h-1 rounded-full bg-slate-100">
              <motion.div
                initial={{ width: 0 }} whileInView={{ width: `${v}%` }} viewport={{ once: true }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="h-full rounded-full bg-orange-400"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BusSnippet() {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Bus #7</span>
        <span className="flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[9px] font-bold text-emerald-600">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> On Route
        </span>
      </div>
      <div className="relative mb-3 h-12 overflow-hidden rounded-2xl border border-slate-100 bg-slate-50">
        <div className="absolute top-1/2 left-4 right-4 h-0.5 -translate-y-1/2 rounded-full bg-slate-200" />
        <motion.div
          initial={{ left: "10%" }} animate={{ left: "60%" }}
          transition={{ duration: 4, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
          style={{ left: "38%" }}
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-orange-500 shadow-md shadow-orange-400/40">
            <Bus className="h-3.5 w-3.5 text-white" />
          </div>
        </motion.div>
        <div className="absolute right-4 top-1/2 -translate-y-1/2">
          <div className="flex h-4 w-4 items-center justify-center rounded-full bg-slate-200">
            <div className="h-1.5 w-1.5 rounded-full bg-slate-400" />
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-500">📍 Koramangala 5th Block</span>
        <span className="font-bold text-orange-500">ETA 4 min</span>
      </div>
    </div>
  );
}

function HomeworkSnippet() {
  const assignments = [
    { subject: "Mathematics", title: "Ch. 7 Problem Set", due: "Tomorrow", done: false },
    { subject: "Science", title: "Lab Report Draft", due: "Fri 5 PM", done: true },
    { subject: "English", title: "Essay: Macbeth", due: "Mon", done: false },
  ];
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Grade 10B</span>
        <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[9px] font-bold text-orange-600">
          2 due soon
        </span>
      </div>
      <div className="space-y-2">
        {assignments.map((a, i) => (
          <div key={i} className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">{a.subject}</p>
                <p className="truncate text-xs font-semibold text-slate-700">{a.title}</p>
              </div>
              {a.done ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              ) : (
                <span className="shrink-0 rounded-md bg-orange-100 px-1.5 py-0.5 text-[8px] font-bold text-orange-600">{a.due}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BroadcastSnippet() {
  const items = [
    { label: "Parent Alert", msg: "Bus #7 arriving in 4 min", t: "Just now", hot: true },
    { label: "Announcement", msg: "Parent-Teacher Meet: Fri 5PM", t: "2m ago", hot: false },
    { label: "Homework", msg: "Math Ch. 7 due tomorrow — Grade 10B", t: "12m ago", hot: false },
  ];
  return (
    <div className="space-y-2">
      {items.map((n, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
          transition={{ delay: i * 0.1, duration: 0.35, ease: "easeOut" }}
          className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3"
        >
          <div className="relative mt-0.5 shrink-0">
            <div className={`flex h-7 w-7 items-center justify-center rounded-xl ${n.hot ? "bg-orange-500" : "bg-slate-200"}`}>
              <Megaphone className={`h-3.5 w-3.5 ${n.hot ? "text-white" : "text-slate-500"}`} />
            </div>
            {n.hot && <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-orange-400 ring-2 ring-white pulse-ring" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[9px] font-bold uppercase tracking-wide text-slate-400">{n.label}</span>
              <span className="shrink-0 text-[9px] text-slate-300">{n.t}</span>
            </div>
            <p className="truncate text-xs font-semibold text-slate-700">{n.msg}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   FEATURE GRID DATA
───────────────────────────────────────────────────────────────── */
const features = [
  { title: "Seamless Communication", desc: "Instant targeted push notifications to parents, teachers, or specific classrooms.", icon: BellRing },
  { title: "Smart Attendance", desc: "One-tap syncing with automated defaulter alerts and monthly analytics.", icon: Fingerprint },
  { title: "Live Bus Tracking", desc: "Uber-style GPS with automated arrival and departure geofence alerts.", icon: MapPin },
  { title: "Analytics Dashboard", desc: "Real-time insights across attendance, academics, and campus operations.", icon: BarChart3 },
  { title: "Report Cards & Grades", desc: "Automated PDF transcripts, secure uploads, and approval workflows.", icon: FileText },
  { title: "Homework & Assignments", desc: "Teachers attach documents; parents receive instant due-date alerts.", icon: BookOpen },
  { title: "Leave Application", desc: "Digital workflows for staff and students with instant admin approval.", icon: CalendarRange },
  { title: "Timetable Management", desc: "Dynamic scheduling showing teacher availability and live periods.", icon: Clock },
  { title: "Role-Based Access", desc: "Granular permissions across Owners, Admins, Teachers, and Drivers.", icon: Users },
  { title: "Native Mobile Apps", desc: "Uncompromised iOS and Android experiences for the whole ecosystem.", icon: Smartphone },
  { title: "Enterprise Security", desc: "Full audit logs, 2FA OTP logins, and isolated per-school databases.", icon: ShieldCheck },
];

/* ─────────────────────────────────────────────────────────────────
   PAGE
───────────────────────────────────────────────────────────────── */
export default function Home() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 font-sans text-slate-900 antialiased">

      <LandingNav />

      {/* ══ HERO ══════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden px-6 pb-0 pt-24 lg:px-8 lg:pt-28">

        {/* Warm tint */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[700px]"
          style={{ background: "radial-gradient(ellipse 70% 60% at 60% -10%, rgba(242,103,34,0.09) 0%, transparent 70%)" }}
        />

        <div className="relative mx-auto max-w-7xl">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12 xl:gap-16">

            {/* ──────────────── LEFT : Copy + CTAs ──────────────── */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={stagger(0.11)}
              className="relative z-10 flex flex-col items-start lg:py-6"
            >
              {/* H1 */}
              <motion.h1
                variants={fadeUp}
                className="mb-5 text-5xl font-black leading-[1.04] tracking-tight text-slate-900 sm:text-6xl lg:text-6xl xl:text-7xl"
              >
                The Unified{" "}
                <span className="relative inline-block">
                  <span className="relative z-10 text-orange-500">Education</span>
                  <svg className="absolute -bottom-1.5 left-0 w-full overflow-visible" viewBox="0 0 300 10" fill="none">
                    <path d="M2 7 C60 2, 130 10, 200 5 C240 2, 275 9, 298 5"
                      stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
                  </svg>
                </span>
                {" "}Ecosystem.
              </motion.h1>

              {/* Sub-headline */}
              <motion.p
                variants={fadeUp}
                className="mb-8 max-w-xl text-lg leading-relaxed text-slate-500 sm:text-xl"
              >
                Replace fragmented software with one breathtaking platform.
                The operating system modern schools deserve.
              </motion.p>

              {/* CTAs */}
              <motion.div variants={fadeUp} className="flex flex-col gap-3 sm:flex-row">
                <motion.a
                  href="/book-demo"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 380, damping: 18 }}
                  className="inline-flex items-center gap-2.5 rounded-full px-8 py-4 text-base font-bold text-white"
                  style={{
                    background: `linear-gradient(135deg, ${ORANGE}, #ea580c)`,
                    boxShadow: "0 8px 28px rgba(242,103,34,0.35), 0 2px 6px rgba(242,103,34,0.2)",
                  }}
                >
                  Book a Demo
                  <ArrowRight className="h-4 w-4" />
                </motion.a>
                <Link
                  href="#platform"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-7 py-4 text-base font-semibold text-slate-700 shadow-sm transition-all hover:border-slate-300 hover:shadow-md"
                >
                  See the Platform
                </Link>
              </motion.div>
            </motion.div>

            {/* ──────────────── RIGHT : Phone Mockup ──────────────── */}
            <div className="relative flex justify-center lg:justify-end lg:pr-12">
              <div
                className="relative max-lg:mx-auto max-lg:scale-[0.88] max-lg:origin-top"
                style={{ width: 320, height: 560 }}
              >
                <motion.div
                  initial={{ opacity: 0, y: 30, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.2, duration: 0.9, ease: "easeOut" }}
                  className="absolute left-1/2 top-0 z-10 -translate-x-1/2"
                >
                  <div className="phone-rotate select-none">
                    <div
                      style={{
                        width: 270,
                        height: 540,
                        borderRadius: "3rem",
                        background: "linear-gradient(145deg, #94a3b8 0%, #64748b 60%, #94a3b8 100%)",
                        padding: 9,
                        boxShadow: "0 0 0 1px rgba(0,0,0,0.1), 0 40px 80px -20px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.5)",
                      }}
                      className="relative overflow-hidden"
                    >
                      <div className="absolute top-3.5 left-1/2 -translate-x-1/2 z-20 h-[22px] w-[72px] rounded-full bg-slate-900" />
                      <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[2.4rem] bg-[#f97316]">
                        <div className="px-4 pt-9 pb-3">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-400/60 text-[10px] font-black text-white">AS</div>
                            <div>
                              <div className="text-[8px] text-orange-200 font-medium">Welcome back 👋</div>
                              <div className="text-[10px] font-extrabold text-white">Good Morning, Aryan</div>
                            </div>
                          </div>
                          <div className="rounded-xl bg-white/15 px-3 py-2 border border-white/20">
                            <div className="text-[7px] font-bold uppercase tracking-widest text-orange-200 mb-0.5">Upcoming</div>
                            <div className="text-[9px] font-extrabold text-white">🏅 Annual Sports Gala — Dec 14</div>
                          </div>
                        </div>
                        <div className="relative flex flex-1 flex-col rounded-t-[2rem] bg-white px-3 pt-4 pb-11">
                          <div className="mb-2 rounded-2xl bg-slate-50 border border-slate-100 p-3 flex items-center gap-3">
                            <div className="relative shrink-0">
                              <svg width="40" height="40" viewBox="0 0 40 40">
                                <circle cx="20" cy="20" r="14" fill="none" stroke="#f1f5f9" strokeWidth="5" />
                                <circle cx="20" cy="20" r="14" fill="none" stroke="#f97316" strokeWidth="5"
                                  strokeLinecap="round"
                                  strokeDasharray={`${2 * Math.PI * 14 * 0.92} ${2 * Math.PI * 14 * 0.08}`}
                                  transform="rotate(-90 20 20)"
                                />
                              </svg>
                              <span className="absolute inset-0 flex items-center justify-center text-[8px] font-extrabold text-slate-800">92%</span>
                            </div>
                            <div>
                              <div className="text-[9px] font-bold text-slate-900">Attendance</div>
                              <div className="text-[8px] text-slate-400">Present this month</div>
                            </div>
                          </div>
                          <div className="mb-2.5 grid grid-cols-2 gap-1.5">
                            {[["📚", "Homework"], ["📢", "Notices"], ["📅", "Leave"], ["📊", "Grades"]].map(([em, l]) => (
                              <div key={l as string} className="rounded-2xl bg-slate-50 border border-slate-100 p-2.5">
                                <div className="text-base mb-0.5">{em}</div>
                                <div className="text-[8px] font-bold text-slate-800">{l}</div>
                              </div>
                            ))}
                          </div>
                          <p className="mb-1.5 text-[7px] font-bold uppercase tracking-widest text-slate-400">Today</p>
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-2.5 py-2">
                              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-orange-100">
                                <Bus className="h-3 w-3 text-orange-500" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-[8px] font-bold text-slate-800">Bus #7 on route</p>
                                <p className="text-[7px] text-slate-400">ETA 4 min</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-2.5 py-2">
                              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                                <BookOpen className="h-3 w-3 text-slate-500" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-[8px] font-bold text-slate-800">Math Ch. 7 due</p>
                                <p className="text-[7px] text-slate-400">Tomorrow · 10B</p>
                              </div>
                            </div>
                          </div>
                          <div className="absolute inset-x-0 bottom-0 flex items-center justify-around border-t border-slate-100 bg-white px-2 py-2.5 rounded-b-[2.4rem]">
                            {[
                              { icon: Zap, active: true },
                              { icon: Bus, active: false },
                              { icon: BellRing, active: false },
                              { icon: Users, active: false },
                            ].map(({ icon: Icon, active }, i) => (
                              <div
                                key={i}
                                className={`flex h-7 w-7 items-center justify-center rounded-lg ${active ? "bg-orange-100" : ""}`}
                              >
                                <Icon className={`h-3.5 w-3.5 ${active ? "text-orange-500" : "text-slate-400"}`} />
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="absolute right-[-4px] top-28 h-14 w-[3px] rounded-l bg-slate-600" />
                      <div className="absolute left-[-4px] top-20 h-10 w-[3px] rounded-r bg-slate-600" />
                      <div className="absolute left-[-4px] top-36 h-10 w-[3px] rounded-r bg-slate-600" />
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Fade gradient */}
          <div className="pointer-events-none mt-4 h-16 bg-gradient-to-b from-transparent to-slate-50" />
        </div>

      </section>

      {/* ══ PROBLEM STATEMENT ═════════════════════════════════════════ */}
      <section className="border-y border-slate-100 bg-white px-6 py-24 lg:px-8 sm:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <motion.h2
            variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.4 }}
            className="mb-5 text-3xl font-black leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl"
          >
            Legacy school software is broken.
            <br />
            <span className="text-orange-500">We rebuilt it from scratch.</span>
          </motion.h2>
          <motion.p
            variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.4 }}
            className="mx-auto max-w-2xl text-lg leading-relaxed text-slate-500"
          >
            Clunky interfaces and disconnected databases frustrate teachers and alienate parents.
            Rivara unifies your entire campus—from the principal's desk to the student's bus seat—into one breathtaking ecosystem.
          </motion.p>
        </div>
      </section>

      {/* ══ BENTO PLATFORM GRID ═══════════════════════════════════════ */}
      <section id="platform" className="px-6 py-24 lg:px-8 sm:py-32">
        <div className="mx-auto max-w-7xl">

          <motion.div
            variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }}
            className="mb-14 lg:mb-16"
          >
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-orange-500">The Rivara Platform</p>
            <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl lg:text-5xl max-w-lg">
              Unmatched operational control.
            </h2>
          </motion.div>

          <motion.div
            variants={stagger(0.08)} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.04 }}
            className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
          >
            <BentoCard title="Smart Attendance" subtitle="Real-time Sync">
              <MiniDonut />
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 p-2.5">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                <p className="text-[11px] font-medium text-emerald-700">Auto-alerts sent to 14 parents</p>
              </div>
            </BentoCard>

            <BentoCard title="Live Bus Tracking" subtitle="Geofence Alerts">
              <BusSnippet />
            </BentoCard>

            <BentoCard title="Homework Hub" subtitle="Due-Date Alerts">
              <HomeworkSnippet />
            </BentoCard>

            <BentoCard title="Instant Broadcasts" subtitle="The Megaphone" className="md:col-span-2 lg:col-span-3">
              <BroadcastSnippet />
            </BentoCard>

          </motion.div>
        </div>
      </section>

      {/* ══ FEATURE GRID ══════════════════════════════════════════════ */}
      <section className="border-t border-slate-100 bg-white px-6 py-24 lg:px-8 sm:py-32">
        <div className="mx-auto max-w-7xl">
          <motion.div
            variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }}
            className="mb-14 text-center lg:mb-16"
          >
            <h2 className="mb-4 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Everything you need.<br className="hidden sm:block" />
              <span className="text-slate-400"> Nothing you don&apos;t.</span>
            </h2>
            <p className="mx-auto max-w-2xl text-lg leading-relaxed text-slate-500">
              A modular architecture that replaces five fragmented tools with one unified pane of glass.
            </p>
          </motion.div>

          <motion.div
            variants={stagger(0.05)} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.04 }}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {features.map((feat) => (
              <motion.div
                key={feat.title}
                variants={fadeUp}
                whileHover={{ y: -5, transition: { type: "spring", stiffness: 300, damping: 20 } }}
                className="group rounded-2xl border border-slate-100 bg-slate-50 p-6 cursor-default transition-shadow hover:shadow-lg hover:shadow-slate-200/60 hover:bg-white hover:border-transparent"
                style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.03)" }}
              >
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-100 bg-white shadow-sm transition-all duration-200 group-hover:border-orange-100 group-hover:bg-orange-50">
                  <feat.icon className="h-5 w-5 text-slate-400 transition-colors duration-200 group-hover:text-orange-500" />
                </div>
                <h3 className="mb-2 text-[15px] font-bold text-slate-900">{feat.title}</h3>
                <p className="text-sm leading-relaxed text-slate-500">{feat.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══ CTA ═══════════════════════════════════════════════════════ */}
      <section className="px-6 py-20 lg:px-8 sm:py-28">
        <div className="mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="relative overflow-hidden rounded-3xl bg-slate-900 px-10 py-16 text-center sm:px-16 lg:px-24 lg:py-20"
            style={{ boxShadow: "0 40px 80px -20px rgba(15,23,42,0.22)" }}
          >
            {/* Orange glow orbs inside CTA */}
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-orange-500/20 blur-[72px]" />
            <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-orange-400/10 blur-[72px]" />

            <div className="relative z-10">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5">
                <TrendingUp className="h-3.5 w-3.5 text-orange-400" />
                <span className="text-xs font-bold uppercase tracking-widest text-orange-300">Get Started Today</span>
              </div>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
                Ready to modernize your campus?
              </h2>
              <p className="mx-auto mb-10 mt-4 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
                Join the forward-thinking schools upgrading to the Rivara ecosystem today.
              </p>
              <motion.a
                href="/book-demo"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 380, damping: 18 }}
                className="inline-flex items-center gap-2.5 justify-center rounded-full px-9 py-4 text-base font-bold text-white"
                style={{
                  background: `linear-gradient(135deg, ${ORANGE}, #ea580c)`,
                  boxShadow: "0 8px 32px rgba(242,103,34,0.4)",
                }}
              >
                Book a Demo
                <ArrowRight className="h-4 w-4" />
              </motion.a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══ FOOTER ════════════════════════════════════════════════════ */}
      <footer className="border-t border-slate-200 bg-white px-6 py-10 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            Rivara<span className="text-orange-500">.</span>
          </span>
          <nav className="flex flex-wrap items-center justify-center gap-6 text-sm font-semibold text-slate-500" aria-label="Footer">
            <Link href="/privacy-policy" className="transition-colors hover:text-slate-900">
              Privacy Policy
            </Link>
            <Link href="/parent/login" className="transition-colors hover:text-slate-900">
              Parent Login
            </Link>
            <Link href="/admin/login" className="transition-colors hover:text-slate-900">
              Staff Login
            </Link>
            <Link href="/book-demo" className="transition-colors hover:text-slate-900">
              Book a Demo
            </Link>
          </nav>
          <span className="text-sm text-slate-400">
            © {new Date().getFullYear()} Rivara Developers. All rights reserved.
          </span>
        </div>
      </footer>

    </div>
  );
}