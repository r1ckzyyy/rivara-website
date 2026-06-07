"use client";

import { useCookieConsentContext } from "./CookieConsentRoot";

type CookieSettingsLinkProps = {
  className?: string;
  children?: React.ReactNode;
};

/** Opens the global cookie settings modal without navigating away. */
export function CookieSettingsLink({
  className,
  children = "Cookie & consent settings",
}: CookieSettingsLinkProps) {
  const { openSettings } = useCookieConsentContext();

  return (
    <button
      type="button"
      onClick={openSettings}
      className={className}
    >
      {children}
    </button>
  );
}
