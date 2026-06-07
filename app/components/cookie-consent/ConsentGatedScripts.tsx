"use client";

import { useEffect, useSyncExternalStore } from "react";
import Script from "next/script";
import { activateOptionalScripts } from "@/lib/cookie-consent/analytics-registry";
import type { CookieConsentStatus } from "@/lib/cookie-consent/constants";
import { subscribeConsentChanged } from "@/lib/cookie-consent/events";
import { getStoredConsentStatus } from "@/lib/cookie-consent/storage";

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

function subscribe(callback: () => void) {
  return subscribeConsentChanged(() => callback());
}

function getSnapshot(): CookieConsentStatus | null {
  return getStoredConsentStatus();
}

function getServerSnapshot(): CookieConsentStatus | null {
  return null;
}

function useConsentStatus() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * Loads non-essential third-party scripts only after consent is "accepted".
 * Set NEXT_PUBLIC_GA_MEASUREMENT_ID to enable Google Analytics.
 */
export function ConsentGatedScripts() {
  const status = useConsentStatus();

  useEffect(() => {
    if (status === "accepted") {
      activateOptionalScripts();
    }
  }, [status]);

  if (status !== "accepted" || !GA_ID) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="rivara-gtag-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}', { anonymize_ip: true });
        `}
      </Script>
    </>
  );
}
