export {
  COOKIE_CONSENT_STORAGE_KEY,
  COOKIE_CONSENT_LEGAL_TEXT,
  COOKIE_CONSENT_CHANGED_EVENT,
  type CookieConsentStatus,
} from "./constants";
export {
  getStoredConsentStatus,
  setStoredConsentStatus,
  clearStoredConsentStatus,
} from "./storage";
export {
  isAnalyticsConsentGranted,
  registerOptionalScript,
  activateOptionalScripts,
  deactivateOptionalScripts,
  trackAnalyticsEvent,
} from "./analytics-registry";
export {
  logConsentToSupabase,
  getAuthenticatedUser,
  type ConsentLogPayload,
} from "./log-consent";
