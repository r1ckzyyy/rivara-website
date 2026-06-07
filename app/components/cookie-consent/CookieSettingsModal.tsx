"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { CookieConsentStatus } from "@/lib/cookie-consent/constants";
import { getAuthenticatedUser } from "@/lib/cookie-consent/log-consent";

type CookieSettingsModalProps = {
  open: boolean;
  onClose: () => void;
  currentStatus: CookieConsentStatus | null;
  onAcceptAll: () => void;
  onRejectAll: () => void;
  onSaveAnalytics: (enabled: boolean) => void;
};

const ACTION_BUTTON_CLASS =
  "flex-1 min-h-[44px] rounded-xl border-2 border-slate-900 bg-white px-4 py-3 text-sm font-bold text-slate-900 transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500";

export function CookieSettingsModal({
  open,
  onClose,
  currentStatus,
  onAcceptAll,
  onRejectAll,
  onSaveAnalytics,
}: CookieSettingsModalProps) {
  const titleId = useId();
  const descId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    if (open) {
      setIsAuthenticated(getAuthenticatedUser() != null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      previousFocus?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const analyticsEnabled = currentStatus === "accepted";

  return (
    <div
      className="fixed inset-0 z-[110] flex items-end justify-center bg-slate-900/50 p-4 sm:items-center"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-xl font-black text-slate-900">
              Cookie Settings
            </h2>
            <p id={descId} className="mt-1 text-sm text-slate-500">
              Manage optional analytics cookies. Essential cookies cannot be disabled.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close cookie settings"
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <ul className="space-y-4">
          <li className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-bold text-slate-900">Essential cookies</p>
                <p className="mt-1 text-sm text-slate-500">
                  Required for authentication, security, and core dashboard features.
                </p>
              </div>
              <span
                className="shrink-0 rounded-md bg-slate-200 px-2 py-1 text-[10px] font-black uppercase tracking-wider text-slate-600"
                aria-label="Essential cookies always enabled"
              >
                Always on
              </span>
            </div>
          </li>

          <li className="rounded-xl border border-slate-200 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <label htmlFor="analytics-cookies" className="font-bold text-slate-900">
                  Analytics cookies
                </label>
                <p className="mt-1 text-sm text-slate-500">
                  Help us measure application performance and improve Rivara.
                </p>
              </div>
              <input
                id="analytics-cookies"
                type="checkbox"
                checked={analyticsEnabled}
                onChange={(event) => onSaveAnalytics(event.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-orange-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
              />
            </div>
          </li>
        </ul>

        <div
          className="mt-6 flex flex-col gap-3 sm:flex-row"
          role="group"
          aria-label="Save cookie preferences"
        >
          <button type="button" onClick={onAcceptAll} className={ACTION_BUTTON_CLASS}>
            Accept All
          </button>
          <button type="button" onClick={onRejectAll} className={ACTION_BUTTON_CLASS}>
            Reject All
          </button>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500">
          {isAuthenticated ? (
            <>
              Withdraw or update consent anytime in{" "}
              <Link
                href="/dashboard/account-settings"
                className="font-bold text-orange-600 underline underline-offset-2 hover:text-orange-700"
              >
                Account Settings
              </Link>
              .
            </>
          ) : (
            <>
              You can also review how we handle data in our{" "}
              <Link
                href="/privacy-policy"
                className="font-bold text-orange-600 underline underline-offset-2 hover:text-orange-700"
              >
                Privacy Policy
              </Link>
              .
            </>
          )}
        </p>
      </div>
    </div>
  );
}
