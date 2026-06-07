"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { CookieConsentStatus } from "@/lib/cookie-consent/constants";
import {
  activateOptionalScripts,
  deactivateOptionalScripts,
} from "@/lib/cookie-consent/analytics-registry";
import { dispatchConsentChanged, subscribeConsentChanged } from "@/lib/cookie-consent/events";
import { logConsentToSupabase } from "@/lib/cookie-consent/log-consent";
import {
  getStoredConsentStatus,
  setStoredConsentStatus,
} from "@/lib/cookie-consent/storage";

export type UseCookieConsentOptions = {
  /** Called after consent is saved; receives Supabase log result when applicable. */
  onConsentLogged?: (params: {
    status: CookieConsentStatus;
    supabase: { ok: boolean; error?: string };
  }) => void;
};

function subscribe(callback: () => void) {
  return subscribeConsentChanged(() => callback());
}

function getSnapshot(): CookieConsentStatus | null {
  return getStoredConsentStatus();
}

function getServerSnapshot(): CookieConsentStatus | null {
  return null;
}

export function useCookieConsent(options: UseCookieConsentOptions = {}) {
  const { onConsentLogged } = options;
  const status = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [hydrated, setHydrated] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const applyStatus = useCallback(
    async (next: CookieConsentStatus) => {
      setStoredConsentStatus(next);
      dispatchConsentChanged(next);

      if (next === "accepted") {
        if (typeof window !== "undefined") {
          (window as Window & { __rivaraAnalyticsBlocked?: boolean }).__rivaraAnalyticsBlocked =
            false;
        }
        activateOptionalScripts();
      } else {
        deactivateOptionalScripts();
      }

      const supabase = await logConsentToSupabase(next);
      onConsentLogged?.({ status: next, supabase });
    },
    [onConsentLogged],
  );

  const acceptAll = useCallback(() => {
    void applyStatus("accepted");
    setSettingsOpen(false);
  }, [applyStatus]);

  const rejectAll = useCallback(() => {
    void applyStatus("rejected");
    setSettingsOpen(false);
  }, [applyStatus]);

  const openSettings = useCallback(() => setSettingsOpen(true), []);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);

  const showBanner = hydrated && status === null;

  return {
    status,
    hydrated,
    showBanner,
    settingsOpen,
    acceptAll,
    rejectAll,
    openSettings,
    closeSettings,
    setSettingsOpen,
    applyStatus,
  };
}
