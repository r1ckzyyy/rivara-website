"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useCookieConsent, type UseCookieConsentOptions } from "@/hooks/useCookieConsent";
import { CookieConsentBanner } from "./CookieConsentBanner";
import { CookieSettingsModal } from "./CookieSettingsModal";
import { ConsentGatedScripts } from "./ConsentGatedScripts";

type CookieConsentContextValue = ReturnType<typeof useCookieConsent>;

const CookieConsentContext = createContext<CookieConsentContextValue | null>(null);

export function useCookieConsentContext(): CookieConsentContextValue {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error("useCookieConsentContext must be used within CookieConsentRoot");
  }
  return ctx;
}

type CookieConsentRootProps = {
  children: ReactNode;
  onConsentLogged?: UseCookieConsentOptions["onConsentLogged"];
};

const COOKIE_SETTINGS_HASH = "cookie-settings";

export function CookieConsentRoot({ children, onConsentLogged }: CookieConsentRootProps) {
  const consent = useCookieConsent({ onConsentLogged });
  const pathname = usePathname();

  useEffect(() => {
    const openFromLocation = () => {
      const hash = window.location.hash.replace(/^#/, "");
      const params = new URLSearchParams(window.location.search);
      if (hash === COOKIE_SETTINGS_HASH || params.get("cookie-settings") === "1") {
        consent.openSettings();
      }
    };

    openFromLocation();
    window.addEventListener("hashchange", openFromLocation);
    return () => window.removeEventListener("hashchange", openFromLocation);
  }, [pathname, consent.openSettings]);

  const handleSaveAnalytics = useCallback(
    (enabled: boolean) => {
      void consent.applyStatus(enabled ? "accepted" : "rejected");
    },
    [consent],
  );

  const value = useMemo(() => consent, [consent]);

  return (
    <CookieConsentContext.Provider value={value}>
      {children}
      <ConsentGatedScripts />
      {consent.showBanner && (
        <CookieConsentBanner
          onAcceptAll={consent.acceptAll}
          onRejectAll={consent.rejectAll}
          onOpenSettings={consent.openSettings}
        />
      )}
      <CookieSettingsModal
        open={consent.settingsOpen}
        onClose={consent.closeSettings}
        currentStatus={consent.status}
        onAcceptAll={consent.acceptAll}
        onRejectAll={consent.rejectAll}
        onSaveAnalytics={handleSaveAnalytics}
      />
    </CookieConsentContext.Provider>
  );
}
