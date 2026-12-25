/** Only known same-app customer pages can be a post-sign-in destination. */
export function authDestination(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || /[\\\x00-\x20]/.test(value)) return "/account";
  try {
    const url = new URL(value, "https://app.local");
    if (url.origin !== "https://app.local" || !["/", "/checkout", "/account", "/rewards", "/affiliate"].includes(url.pathname)) return "/account";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch { return "/account"; }
}
