import { COOKIE_CONSENT_CHANGED_EVENT, type CookieConsentStatus } from "./constants";

export function dispatchConsentChanged(status: CookieConsentStatus): void {
  if (typeof window === "undefined") return;

  window.dispatchEvent(
    new CustomEvent(COOKIE_CONSENT_CHANGED_EVENT, { detail: { status } }),
  );
}

export function subscribeConsentChanged(
  listener: (status: CookieConsentStatus) => void,
): () => void {
  if (typeof window === "undefined") return () => {};

  const handler = (event: Event) => {
    const custom = event as CustomEvent<{ status: CookieConsentStatus }>;
    listener(custom.detail.status);
  };

  window.addEventListener(COOKIE_CONSENT_CHANGED_EVENT, handler);
  return () => window.removeEventListener(COOKIE_CONSENT_CHANGED_EVENT, handler);
}
