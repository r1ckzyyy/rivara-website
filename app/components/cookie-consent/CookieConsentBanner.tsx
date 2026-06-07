"use client";

import { COOKIE_CONSENT_LEGAL_TEXT } from "@/lib/cookie-consent/constants";

type CookieConsentBannerProps = {
  onAcceptAll: () => void;
  onRejectAll: () => void;
  onOpenSettings: () => void;
};

const ACTION_BUTTON_CLASS =
  "flex-1 min-h-[44px] rounded-xl border-2 border-slate-900 bg-white px-4 py-3 text-sm font-bold text-slate-900 transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500";

export function CookieConsentBanner({
  onAcceptAll,
  onRejectAll,
  onOpenSettings,
}: CookieConsentBannerProps) {
  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-description"
      className="fixed inset-x-0 bottom-0 z-[100] border-t border-slate-200 bg-white/95 p-4 shadow-[0_-8px_30px_rgba(15,23,42,0.12)] backdrop-blur-md sm:p-6"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-4">
        <div>
          <h2
            id="cookie-consent-title"
            className="text-base font-black text-slate-900 sm:text-lg"
          >
            Cookie preferences
          </h2>
          <p
            id="cookie-consent-description"
            className="mt-2 text-sm leading-relaxed text-slate-600"
          >
            {COOKIE_CONSENT_LEGAL_TEXT}
          </p>
        </div>

        <div
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
          role="group"
          aria-label="Cookie consent actions"
        >
          <button type="button" onClick={onAcceptAll} className={ACTION_BUTTON_CLASS}>
            Accept All
          </button>
          <button type="button" onClick={onRejectAll} className={ACTION_BUTTON_CLASS}>
            Reject All
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="min-h-[44px] px-2 text-center text-sm font-bold text-orange-600 underline underline-offset-4 transition-colors hover:text-orange-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 sm:min-w-[8.5rem]"
          >
            Cookie Settings
          </button>
        </div>
      </div>
    </div>
  );
}
