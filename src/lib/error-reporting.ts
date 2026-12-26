import * as Sentry from "@sentry/react";
import { canTrack } from "./consent";

const routes = new Set(["/", "/auth", "/reset-password", "/account", "/rewards", "/checkout", "/terms", "/privacy", "/refund-policy", "/shipping-policy", "/research-library", "/compliance", "/test-results", "/faq", "/affiliate", "/contact", "/become-an-affiliate"]);

function routeName(path: string): string {
  if (routes.has(path)) return path;
  if (path.startsWith("/product/")) return "/product/:id";
  if (path === "/admin" || path.startsWith("/admin/")) return "/admin/*";
  return "/not-found";
}

function sourceFile(filename?: string): string | undefined {
  if (!filename) return undefined;
  try {
    const url = new URL(filename, location.origin);
    if (url.origin !== location.origin || !/^\/(src|assets|node_modules)\//.test(url.pathname)) return undefined;
    return `${url.origin}${url.pathname}`;
  } catch { return undefined; }
}

/** Only technical error metadata leaves the browser; arbitrary error text may contain customer data. */
export async function prepareError(event: Sentry.ErrorEvent): Promise<Sentry.ErrorEvent | null> {
  if (!(await canTrack("analytics"))) return null;
  const path = routeName(location.pathname);
  return {
    type: undefined,
    event_id: event.event_id,
    timestamp: event.timestamp,
    platform: "javascript",
    level: "error",
    environment: import.meta.env.PROD ? "production" : "development",
    transaction: path,
    request: { url: `${location.origin}${path}` },
    exception: {
      values: event.exception?.values?.map(exception => ({
        type: ["Error", "TypeError", "ReferenceError", "SyntaxError", "RangeError", "URIError", "EvalError"].includes(exception.type ?? "") ? exception.type : "Error",
        value: "Store browser error (details withheld for privacy)",
        stacktrace: exception.stacktrace ? {
          frames: exception.stacktrace.frames?.map(frame => ({
            filename: sourceFile(frame.filename),
            function: frame.function?.replace(/[^a-zA-Z0-9_.$<> ]/g, "").slice(0, 120),
            lineno: frame.lineno,
            colno: frame.colno,
            in_app: frame.in_app,
          })),
        } : undefined,
      })),
    },
  };
}

let initialized = false;
export function initializeErrorReporting() {
  const dsn = import.meta.env.VITE_LOVABLE_CONNECTOR_SENTRY_DSN;
  // A missing connection must never prevent shopping.
  if (initialized || !dsn) return;
  initialized = true;
  Sentry.init({
    dsn,
    sendDefaultPii: false,
    maxBreadcrumbs: 0,
    tracesSampleRate: 0,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0,
    integrations: defaults => defaults.filter(integration => !["Breadcrumbs", "BrowserSession", "HttpContext"].includes(integration.name)),
    beforeSend: prepareError,
    beforeSendTransaction: () => null,
  });
}