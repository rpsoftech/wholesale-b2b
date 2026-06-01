import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { siteSettingsApi } from "../api/siteSettings";

const SiteSettingsContext = createContext(null);

// Last-resort fallback so the UI never renders a broken wa.me/ link if the
// settings call fails. Admin should set the real number in /admin/settings.
const FALLBACK_NUMBER = "919999999999";

// Pretty-print an E.164 (no '+') number for display. Indian 91+10-digit
// numbers get grouped (+91 70168 79936); anything else just gets a leading '+'.
function formatPhone(num) {
  if (/^91\d{10}$/.test(num)) {
    const n = num.slice(2);
    return `+91 ${n.slice(0, 5)} ${n.slice(5)}`;
  }
  return `+${num}`;
}

/**
 * Loads public site settings (WhatsApp number, brand name, support contacts)
 * once at app start and makes them available to every component below it.
 *
 * Exposes a `setSettings` so an admin updating the settings page can push the
 * fresh values into context without a full reload.
 */
export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState({
    whatsappAdminNumber: null,
    businessName: null,
    supportEmail: null,
    supportPhone: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    siteSettingsApi
      .getPublic()
      .then((d) => active && setSettings(d || {}))
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => {
    const number = settings.whatsappAdminNumber || FALLBACK_NUMBER;
    return {
      ...settings,
      loading,
      setSettings,
      // Derived helpers — used everywhere instead of hardcoded numbers.
      whatsappNumber: number,
      whatsappConfigured: Boolean(settings.whatsappAdminNumber),
      telHref: `tel:+${number}`,
      // Human-friendly number for display (prefers an explicit support phone).
      phoneDisplay: settings.supportPhone || formatPhone(number),
      // Build a wa.me URL with an optional pre-filled message
      waLink: (message) =>
        `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ""}`,
    };
  }, [settings, loading]);

  return (
    <SiteSettingsContext.Provider value={value}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx)
    throw new Error("useSiteSettings must be used inside <SiteSettingsProvider>");
  return ctx;
}
