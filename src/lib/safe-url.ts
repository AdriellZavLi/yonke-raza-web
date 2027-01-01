export const FACEBOOK_ALLOWED_HOSTS = ["facebook.com"] as const;
export const MERCADOLIBRE_ALLOWED_HOSTS = [
  "mercadolibre.com.mx",
  "mercadolibre.com",
] as const;

export function getSafeExternalUrl(
  raw: string | undefined,
  allowedHostSuffixes: readonly string[],
): string | undefined {
  if (!raw) return undefined;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== "https:") return undefined;
    if (parsed.username || parsed.password) return undefined;
    const host = parsed.hostname.toLowerCase();
    const matches = allowedHostSuffixes.some(
      (suffix) => host === suffix || host.endsWith(`.${suffix}`),
    );
    return matches ? parsed.toString() : undefined;
  } catch {
    return undefined;
  }
}
