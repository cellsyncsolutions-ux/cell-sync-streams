import { CreditCard, Mail, PackageCheck, FlaskConical } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";

const OrderProcess = () => {
  const { t, lang } = useLanguage();

  const steps = [
    { n: "01", icon: CreditCard, t: t("orderproc_s1_t"), d: t("orderproc_s1_d") },
    { n: "02", icon: Mail, t: t("orderproc_s2_t"), d: t("orderproc_s2_d") },
    { n: "03", icon: PackageCheck, t: t("orderproc_s3_t"), d: t("orderproc_s3_d") },
    { n: "04", icon: FlaskConical, t: t("orderproc_s4_t"), d: t("orderproc_s4_d") },
  ];

  return (
    <section id="order-process" className="py-20 md:py-28 bg-background">
      <div className="container">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary mb-3">
            {t("orderproc_kicker")}
          </p>
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground mb-4">
            {t("orderproc_title")}
          </h2>
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
            {t("orderproc_sub")}
          </p>
        </div>

        <p role="status" className="mb-8 rounded-lg border border-border bg-secondary p-4 text-center text-sm">{lang === "es" ? "Los pedidos nuevos están pausados mientras preparamos las opciones de pago. Puedes explorar los productos y conservar tu carrito. Los pasos siguientes se aplicarán cuando se reabran los pedidos." : "New orders are paused while we prepare payment options. You can browse products and keep your cart. The steps below will apply when ordering reopens."}</p>
        <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((s) => (
            <li
              key={s.n}
              className="relative rounded-2xl border border-border bg-card p-6 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="grid place-items-center h-10 w-10 rounded-md bg-secondary">
                  <s.icon className="h-5 w-5 text-primary" aria-hidden="true" />
                </span>
                <span className="text-2xl font-extrabold text-muted-foreground/60 tabular-nums">
                  {s.n}
                </span>
              </div>
              <h3 className="text-base font-bold uppercase tracking-wide text-foreground">{s.t}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{s.d}</p>
            </li>
          ))}
        </ol>

        <p className="mt-8 text-xs text-muted-foreground italic text-center max-w-2xl mx-auto">
          {t("orderproc_note")}
        </p>
      </div>
    </section>
  );
};

export default OrderProcess;
