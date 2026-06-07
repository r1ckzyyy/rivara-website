import type { CookieConsentStatus } from "./constants";
import { getSupabaseBrowserClient } from "../supabase/client";

export type ConsentLogPayload = {
  user_id: string | number;
  consent_type: "cookie_analytics";
  status: CookieConsentStatus;
  user_agent?: string;
  page_url?: string;
};

export type ActiveUser = {
  id?: string | number;
  user_id?: string | number;
};

function resolveUserId(user: ActiveUser): string | number | null {
  const id = user.id ?? user.user_id;
  return id != null ? id : null;
}

/** Read Rivara session user from localStorage (dashboard auth). */
export function getAuthenticatedUser(): ActiveUser | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = localStorage.getItem("active_user");
    if (!raw) return null;
    return JSON.parse(raw) as ActiveUser;
  } catch {
    return null;
  }
}

/**
 * Persist cookie consent to Supabase `user_consent_logs` when the user is authenticated.
 * Requires NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
 */
export async function logConsentToSupabase(
  status: CookieConsentStatus,
): Promise<{ ok: boolean; error?: string }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return { ok: false, error: "Supabase is not configured" };
  }

  const user = getAuthenticatedUser();
  const userId = user ? resolveUserId(user) : null;
  if (!userId) {
    return { ok: false, error: "User is not authenticated" };
  }

  const row: ConsentLogPayload = {
    user_id: userId,
    consent_type: "cookie_analytics",
    status,
    user_agent: typeof navigator !== "undefined" ? navigator.userAgent : undefined,
    page_url: typeof window !== "undefined" ? window.location.href : undefined,
  };

  const { error } = await supabase.from("user_consent_logs").insert(row);

  if (error) {
    console.error("[cookie-consent] Failed to log consent:", error.message);
    return { ok: false, error: error.message };
  }

  return { ok: true };
}
