import Link from "next/link";
import {
  Shield,
  Building2,
  Database,
  Scale,
  Baby,
  Lock,
  UserCheck,
  ArrowLeft,
  Cookie,
} from "lucide-react";
import { CookieSettingsLink } from "@/app/components/cookie-consent/CookieSettingsLink";
import {
  POLICY_LAST_UPDATED,
  POLICY_SECTIONS,
  POLICY_TOC,
  type PolicySection,
} from "./content";

const SECTION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "data-controller": Building2,
  "information-we-collect": Database,
  "lawful-basis": Scale,
  minors: Baby,
  security: Lock,
  "user-rights": UserCheck,
};

function PlaceholderBlock({ placeholders }: { placeholders: PolicySection["placeholders"] }) {
  if (!placeholders?.length) return null;

  return (
    <dl className="mt-6 space-y-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50/80 p-5 sm:p-6">
      {placeholders.map((field) => (
        <div key={field.label}>
          <dt className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            {field.label}
          </dt>
          <dd className="mt-1 font-medium text-slate-800">{field.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function PolicySectionBlock({ section }: { section: PolicySection }) {
  const Icon = SECTION_ICONS[section.id] ?? Shield;

  return (
    <section
      id={section.id}
      className="scroll-mt-28 border-b border-slate-100 py-12 last:border-b-0"
      aria-labelledby={`${section.id}-heading`}
    >
      <div className="mb-6 flex items-start gap-4">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600"
          aria-hidden
        >
          <Icon className="h-5 w-5" />
        </div>
        <h2
          id={`${section.id}-heading`}
          className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl"
        >
          {section.title}
        </h2>
      </div>

      {section.paragraphs?.map((paragraph) => (
        <p key={paragraph.slice(0, 48)} className="mb-4 text-base leading-relaxed text-slate-600">
          {paragraph}
        </p>
      ))}

      <PlaceholderBlock placeholders={section.placeholders} />

      {section.subsections?.map((sub) => (
        <div key={sub.title} className="mt-8">
          <h3 className="mb-3 text-sm font-black uppercase tracking-widest text-slate-800">
            {sub.title}
          </h3>
          <ul className="space-y-2.5">
            {sub.items.map((item) => (
              <li
                key={item.slice(0, 40)}
                className="flex gap-3 text-base leading-relaxed text-slate-600"
              >
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500"
                  aria-hidden
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {section.list && (
        <ol className="mt-4 space-y-4">
          {section.list.map((item, index) => (
            <li
              key={item.slice(0, 40)}
              className="flex gap-4 rounded-xl border border-slate-100 bg-white p-4 text-base leading-relaxed text-slate-600 shadow-sm"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-xs font-black text-white">
                {index + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4 lg:px-8">
          <Link
            href="/"
            className="text-lg font-extrabold tracking-tight text-slate-900 transition-opacity hover:opacity-70"
          >
            Rivara<span className="text-orange-500">.</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition-colors hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to home
          </Link>
        </div>
      </header>

      {/* Hero */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 lg:px-8 lg:py-16">
          <div className="flex max-w-3xl flex-col gap-4">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1">
              <Shield className="h-3.5 w-3.5 text-orange-600" aria-hidden />
              <span className="text-[10px] font-black uppercase tracking-widest text-orange-700">
                Legal · Privacy
              </span>
            </div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
              Privacy Policy
            </h1>
            <p className="text-lg leading-relaxed text-slate-500">
              This policy describes how Rivara—the operating system for modern schools—collects,
              processes, and protects personal data across our multi-tenant educational platform,
              including information relating to minors and school employees.
            </p>
            <p className="text-sm font-semibold text-slate-400">
              Last updated: {POLICY_LAST_UPDATED}
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-10 lg:px-8 lg:py-14">
        <div className="grid gap-12 lg:grid-cols-[240px_1fr] lg:gap-16">
          {/* Table of contents */}
          <nav
            className="lg:sticky lg:top-28 lg:self-start"
            aria-label="Privacy policy sections"
          >
            <p className="mb-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
              On this page
            </p>
            <ul className="space-y-1 border-l-2 border-slate-200 pl-4">
              {POLICY_TOC.map(({ id, title }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="block py-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-orange-600 focus-visible:text-orange-600 focus-visible:outline-none"
                  >
                    {title.replace(/^\d+\.\s*/, "")}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-8 hidden rounded-2xl border border-slate-200 bg-white p-4 lg:block">
              <p className="text-xs font-bold text-slate-800">Questions?</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Contact your school administrator or our DPO using the details in Section 1.
              </p>
              <CookieSettingsLink className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 hover:text-orange-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500">
                <Cookie className="h-3.5 w-3.5" aria-hidden />
                Cookie & consent settings
              </CookieSettingsLink>
            </div>
          </nav>

          {/* Main content */}
          <article className="min-w-0 rounded-3xl border border-slate-200 bg-white px-6 py-2 shadow-sm sm:px-10 lg:px-12">
            {POLICY_SECTIONS.map((section) => (
              <PolicySectionBlock key={section.id} section={section} />
            ))}

            <footer className="border-t border-slate-100 py-10">
              <p className="text-sm leading-relaxed text-slate-500">
                Rivara may update this Privacy Policy to reflect changes in law, product features, or
                institutional requirements. Material changes will be communicated to subscribing schools
                in advance of taking effect.
              </p>
              <div className="mt-6 flex flex-wrap gap-4">
                <Link
                  href="/"
                  className="text-sm font-bold text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline"
                >
                  Return to homepage
                </Link>
                <Link
                  href="/book-demo"
                  className="text-sm font-bold text-orange-600 underline-offset-4 hover:text-orange-700 hover:underline"
                >
                  Book a demo
                </Link>
              </div>
            </footer>
          </article>
        </div>
      </div>

      <footer className="border-t border-slate-200 bg-white px-6 py-8 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 sm:flex-row">
          <span className="text-sm font-extrabold tracking-tight text-slate-900">
            Rivara<span className="text-orange-500">.</span>
          </span>
          <span className="text-xs text-slate-400">
            © {new Date().getFullYear()} Rivara Developers. All rights reserved.
          </span>
        </div>
      </footer>
    </div>
  );
}
