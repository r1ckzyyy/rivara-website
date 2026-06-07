import { getStoredConsentStatus } from "./storage";

type OptionalScriptLoader = () => void;

const pendingLoaders: OptionalScriptLoader[] = [];
let optionalScriptsActivated = false;

/** Returns true only when the user has explicitly accepted optional cookies. */
export function isAnalyticsConsentGranted(): boolean {
  return getStoredConsentStatus() === "accepted";
}

/**
 * Queue or run a non-essential script loader. Loaders never run until consent is "accepted".
 */
export function registerOptionalScript(loader: OptionalScriptLoader): void {
  if (typeof window === "undefined") return;

  if (isAnalyticsConsentGranted()) {
    loader();
    return;
  }

  pendingLoaders.push(loader);
}

/** Invoke all queued optional script loaders after the user accepts. */
export function activateOptionalScripts(): void {
  if (typeof window === "undefined" || optionalScriptsActivated) return;
  if (!isAnalyticsConsentGranted()) return;

  optionalScriptsActivated = true;
  const loaders = [...pendingLoaders];
  pendingLoaders.length = 0;
  loaders.forEach((load) => {
    try {
      load();
    } catch (error) {
      console.error("[cookie-consent] Optional script failed to load:", error);
    }
  });
}

/** Block future optional script loads (existing third-party scripts may remain in memory). */
export function deactivateOptionalScripts(): void {
  optionalScriptsActivated = false;
  pendingLoaders.length = 0;

  if (typeof window !== "undefined") {
    (window as Window & { __rivaraAnalyticsBlocked?: boolean }).__rivaraAnalyticsBlocked =
      true;
  }
}

/** Safe analytics call — no-ops unless consent is granted. */
export function trackAnalyticsEvent(
  eventName: string,
  payload?: Record<string, unknown>,
): void {
  if (!isAnalyticsConsentGranted()) return;
  if (
    typeof window !== "undefined" &&
    (window as Window & { __rivaraAnalyticsBlocked?: boolean }).__rivaraAnalyticsBlocked
  ) {
    return;
  }

  const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag === "function") {
    gtag("event", eventName, payload);
  }
}
