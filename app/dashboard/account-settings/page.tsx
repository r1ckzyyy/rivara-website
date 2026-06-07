"use client";

import Link from "next/link";
import { Shield, ArrowLeft } from "lucide-react";
import { useCookieConsentContext } from "@/app/components/cookie-consent/CookieConsentRoot";

const ACTION_BUTTON_CLASS =
  "flex-1 min-h-[44px] rounded-xl border-2 border-slate-900 bg-white px-4 py-3 text-sm font-bold text-slate-900 transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500";

export default function AccountSettingsPage() {
  const { status, acceptAll, rejectAll, openSettings, applyStatus } =
    useCookieConsentContext();

  return (
    <div className="max-w-2xl">
      <Link
        href="/dashboard"
        className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to dashboard
      </Link>

      <h1 className="text-3xl font-black tracking-tight text-slate-900">Account Settings</h1>
      <p className="mt-2 text-slate-500">Manage privacy and cookie preferences for your account.</p>

      <section
        className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        aria-labelledby="cookie-prefs-heading"
      >
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-xl bg-orange-50 p-2 text-orange-600">
            <Shield className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <h2 id="cookie-prefs-heading" className="text-lg font-black text-slate-900">
              Cookie & analytics consent
            </h2>
            <p className="text-sm text-slate-500">
              Current status:{" "}
              <span className="font-bold text-slate-800">
                {status === "accepted"
                  ? "Analytics accepted"
                  : status === "rejected"
                    ? "Analytics rejected"
                    : "Not set"}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row" role="group" aria-label="Update cookie consent">
          <button type="button" onClick={acceptAll} className={ACTION_BUTTON_CLASS}>
            Accept All
          </button>
          <button type="button" onClick={rejectAll} className={ACTION_BUTTON_CLASS}>
            Reject All
          </button>
        </div>

        <button
          type="button"
          onClick={openSettings}
          className="mt-4 text-sm font-bold text-orange-600 underline underline-offset-4 hover:text-orange-700"
        >
          Open Cookie Settings
        </button>

        {status && (
          <button
            type="button"
            onClick={() => void applyStatus("rejected")}
            className="mt-6 block text-sm font-semibold text-slate-500 underline underline-offset-2 hover:text-slate-800"
          >
            Withdraw analytics consent
          </button>
        )}
      </section>
    </div>
  );
}
