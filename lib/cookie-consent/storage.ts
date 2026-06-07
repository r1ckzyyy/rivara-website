import {
  COOKIE_CONSENT_STORAGE_KEY,
  type CookieConsentStatus,
} from "./constants";

export function getStoredConsentStatus(): CookieConsentStatus | null {
  if (typeof window === "undefined") return null;

  const raw = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
  if (raw === "accepted" || raw === "rejected") return raw;
  return null;
}

export function setStoredConsentStatus(status: CookieConsentStatus): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, status);
}

export function clearStoredConsentStatus(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(COOKIE_CONSENT_STORAGE_KEY);
}
