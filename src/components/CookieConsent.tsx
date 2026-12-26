import { useEffect, useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Cookie } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useLanguage } from "@/i18n/LanguageContext";
import { needsAnswer, onConsentChange, readChoice, type Choice } from "@/lib/consent";
import { recordConsentChoices } from "@/lib/consent-evidence";

const purposes = ["analytics", "advertising"] as const;

export default function CookieConsent() {
  const { lang } = useLanguage();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [advertising, setAdvertising] = useState(false);
  const [error, setError] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const privacy = pathname === "/privacy";
  const gpc = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
  const tx = (en: string, es: string) => lang === "es" ? es : en;
  const settingsLabel = tx("Cookie settings", "Configuración de cookies");

  useEffect(() => {
    let active = true;
    const refresh = () => {
      setAnalytics(readChoice("analytics") === "granted");
      setAdvertising(readChoice("advertising") === "granted");
      void needsAnswer([...purposes]).then(answer => { if (active) setOpen(answer); });
    };
    refresh();
    const unsubscribe = onConsentChange(refresh);
    return () => { active = false; unsubscribe(); };
  }, []);

  useEffect(() => {
    const content = document.getElementById("site-content");
    if (!content) return;
    if (open && !privacy) content.setAttribute("inert", "");
    else content.removeAttribute("inert");
    if (!open || !privacy || !panel.current) return () => content.removeAttribute("inert");
    const observer = new ResizeObserver(entries => {
      content.style.paddingBottom = `${Math.ceil(entries[0]?.contentRect.height ?? 0) + 48}px`;
    });
    observer.observe(panel.current);
    return () => { observer.disconnect(); content.style.paddingBottom = ""; content.removeAttribute("inert"); };
  }, [open, privacy, settings]);

  function save(analyticsChoice: Choice, advertisingChoice: Choice) {
    try {
      recordConsentChoices({ analytics: gpc ? "denied" : analyticsChoice, advertising: gpc ? "denied" : advertisingChoice }, lang);
      setError(false); setOpen(false); setSettings(false);
    } catch { setError(true); }
  }

  const body = <>
    <h2 id="cookie-title" className="text-xl font-semibold text-foreground">{settings ? settingsLabel : tx("Your privacy choices", "Sus opciones de privacidad")}</h2>
    <p id="cookie-description" className="text-sm leading-relaxed text-foreground">
      {tx("We count visits without identifying you. If you accept analytics, we also measure clicks and send privacy-limited browser error reports to Sentry. Advertising cookies, when enabled, help measure eligible advertising results. This helps us improve the site and measure our advertising.", "Contamos visitas sin identificarle. Si acepta los análisis, también medimos clics y enviamos a Sentry informes de errores del navegador con datos limitados para proteger su privacidad. Las cookies publicitarias, cuando están habilitadas, ayudan a medir los resultados publicitarios permitidos. Esto nos ayuda a mejorar el sitio y medir nuestra publicidad.")}
    </p>
    <Link to="/privacy" className="text-sm text-foreground underline underline-offset-4">{tx("Privacy policy", "Política de privacidad")}</Link>
    {gpc && <p className="text-sm text-foreground">{tx("Your browser’s privacy signal applies. Optional tracking is off.", "Se aplica la señal de privacidad de su navegador. El seguimiento opcional está desactivado.")}</p>}
    {settings && <div className="divide-y divide-border">
      <div className="flex justify-between gap-4 py-3"><span className="text-sm font-medium">{tx("Necessary", "Necesarias")}</span><span className="text-sm text-muted-foreground">{tx("Always on", "Siempre activas")}</span></div>
      <div className="flex items-center justify-between gap-4 py-3"><label htmlFor="cookie-analytics" className="text-sm">{tx("Analytics and error reports, provided by Lovable and Sentry", "Análisis e informes de errores, proporcionados por Lovable y Sentry")}</label><Switch id="cookie-analytics" checked={analytics && !gpc} disabled={gpc} onCheckedChange={setAnalytics} /></div>
      <div className="flex items-center justify-between gap-4 py-3"><label htmlFor="cookie-advertising" className="text-sm">{tx("Advertising, provided by Meta", "Publicidad, proporcionada por Meta")}</label><Switch id="cookie-advertising" checked={advertising && !gpc} disabled={gpc} onCheckedChange={setAdvertising} /></div>
      <p className="py-3 text-xs leading-relaxed text-muted-foreground">{tx("Meta tracking is not enabled yet. This choice does not sign you up for marketing emails. You can change your choices here at any time.", "El seguimiento de Meta aún no está habilitado. Esta elección no le suscribe a correos de marketing. Puede cambiar sus opciones aquí en cualquier momento.")}</p>
    </div>}
    {error && <p role="alert" className="text-sm text-destructive">{tx("We couldn’t save your choices. Please allow site storage and try again.", "No pudimos guardar sus opciones. Permita el almacenamiento del sitio e inténtelo de nuevo.")}</p>}
    <div className="grid grid-cols-2 gap-3">
      <Button variant="outline" onClick={() => save("denied", "denied")}>{tx("Reject all", "Rechazar todo")}</Button>
      <Button variant="outline" onClick={() => save("granted", "granted")}>{tx("Accept all", "Aceptar todo")}</Button>
    </div>
    {settings ? <Button variant="secondary" onClick={() => save(analytics ? "granted" : "denied", advertising ? "granted" : "denied")}>{tx("Save choices", "Guardar opciones")}</Button> : <Button variant="ghost" onClick={() => setSettings(true)}>{settingsLabel}</Button>}
  </>;

  return <>
    {!open && <Button variant="outline" size="sm" className="fixed bottom-3 left-3 z-40 gap-2 bg-background text-foreground print:hidden" onClick={() => { setAnalytics(readChoice("analytics") === "granted"); setAdvertising(readChoice("advertising") === "granted"); setSettings(true); setOpen(true); }}><Cookie className="h-4 w-4" />{settingsLabel}</Button>}
    {open && privacy && <div ref={panel} role="region" aria-labelledby="cookie-title" className="fixed inset-x-0 bottom-0 z-[120] max-h-[70dvh] overflow-y-auto border-t border-border bg-background p-4 text-foreground shadow-card"><div className="mx-auto grid max-w-xl gap-3">{body}</div></div>}
    <DialogPrimitive.Root open={open && !privacy}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[120] bg-foreground/70" />
        <DialogPrimitive.Content aria-labelledby="cookie-title" aria-describedby="cookie-description" onEscapeKeyDown={e => e.preventDefault()} onPointerDownOutside={e => e.preventDefault()} onInteractOutside={e => e.preventDefault()} className="fixed left-1/2 top-1/2 z-[121] grid max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto rounded-lg border border-border bg-background p-5 text-foreground shadow-card">
          <DialogPrimitive.Title className="sr-only">{settingsLabel}</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">{tx("Manage analytics and advertising permission", "Administrar los permisos de análisis y publicidad")}</DialogPrimitive.Description>
          {body}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  </>;
}
