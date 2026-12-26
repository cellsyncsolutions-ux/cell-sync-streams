import { useLanguage } from "@/i18n/LanguageContext";
import PrivacyEs from "./es/PrivacyEs";
import PolicyLayout from "./PolicyLayout";

const PrivacyEn = () => (
  <PolicyLayout title="Privacy Policy" lastUpdated="December 26, 2026">
    <p>
      This Privacy Policy describes how Cell Sync Solutions ("we," "us," or "our") collects, uses,
      and protects information when you visit cellsyncsolutions.com or place an order with us.
    </p>

    <h2>1. Information We Collect</h2>
    <ul>
      <li><strong>Account information:</strong> name, email, password (hashed).</li>
      <li><strong>Order &amp; shipping information:</strong> shipping address, order history, points balance.</li>
      <li><strong>Payment information:</strong> processed by our PCI-compliant payment processor; we do <strong>not</strong> store full card numbers on our servers.</li>
      <li><strong>Usage information:</strong> IP address, browser type, pages visited, referring URL, and similar telemetry collected via cookies and standard server logs.</li>
    </ul>

    <h2>2. How We Use Information</h2>
    <ul>
      <li>To process orders, ship products, and provide customer support.</li>
      <li>To operate the loyalty points program and manage your account.</li>
      <li>To detect, prevent, and investigate fraud, abuse, or violations of our Terms.</li>
      <li>To send transactional emails (order confirmations, shipping updates, account notices).</li>
      <li>With your consent, to send marketing communications you may opt out of at any time.</li>
      <li>To comply with legal obligations and respond to lawful requests.</li>
    </ul>

    <h2>3. Sharing of Information</h2>
    <p>
      We do not sell your personal information. We share information only with:
    </p>
    <ul>
      <li>Service providers who help us operate (payment processor, shipping carriers, hosting, email).</li>
      <li>Law enforcement or regulators when legally required.</li>
      <li>A successor entity in connection with a merger, acquisition, or sale of assets.</li>
    </ul>

    <h2>4. Cookies</h2>
    <p>
      We use cookies and similar technologies for essential site functionality (login session, cart),
      analytics, and fraud prevention. You may disable cookies in your browser, but parts of the
      Site may not function properly.
    </p>

    <h3>Cookie choices and advertising</h3>
    <p>
      Cookie settings is available on every page. Separate analytics and advertising choices
      are requested in the EU/EEA, United Kingdom, Switzerland, Canada, and when your location
      cannot be established. Elsewhere optional measurement may run unless you refuse.
      A refusal or your browser's Global Privacy Control signal overrides acceptance and location.
      Lovable continues anonymous visit, performance, and error counting; consent controls clicks
      and optional interactions, not essential hosting or account functionality.
    </p>
    <p>
      Meta (Facebook and Instagram) advertising measurement is currently disabled while we verify
      data source restrictions. If eligible measurement is enabled, advertising permission will
      control cookies and sharing of permitted browser, page, and event information with Meta for
      measuring results, advertising optimization, and remarketing. We do not enable customer
      matching or share your email, phone, or shipping address through this setup. Sensitive or
      prohibited information must not be sent, even with consent.
    </p>
    <p>
      We store your dated, separate choices and the notice version on your device, retaining
      prior acceptance when you withdraw. Acceptance lasts up to 365 days; refusal is requested
      again after 183 days but does not automatically enable tracking. You may withdraw using
      Cookie settings at any time; changes also apply in other open tabs. Advertising permission
      is separate from the optional cart-reminder email subscription.
    </p>
    <h3>Error reporting</h3>
    <p>
      We use Sentry to diagnose browser errors, subject to your analytics choice and regional
      consent requirements. Reports contain the error type, technical stack locations and a
      generalized page path. Our setup removes customer details, arbitrary error messages,
      URL queries, form contents and interaction logs before sending; session recording and
      performance tracing are disabled. Reports are sent directly to Sentry. See{" "}
      <a className="text-primary underline" href="https://sentry.io/privacy/" target="_blank" rel="noopener noreferrer">Sentry's privacy policy</a>.
    </p>
    <h2>5. Data Retention</h2>
    <p>
      We retain account and order data for as long as your account is active and as required to
      comply with tax, accounting, and legal obligations (typically 7 years for transaction
      records).
    </p>

    <h2>6. Security</h2>
    <p>
      We use industry-standard safeguards including encryption in transit (TLS), encryption at rest,
      role-based access controls, and row-level security on all customer data. No system is 100%
      secure; we cannot guarantee absolute security.
    </p>

    <h2>7. Your Rights</h2>
    <p>
      Depending on your jurisdiction, you may have the right to access, correct, delete, or export
      your personal data, and to opt out of certain processing. To exercise these rights, email{" "}
      <a className="text-primary underline" href="mailto:privacy@cellsyncsolutions.com">privacy@cellsyncsolutions.com</a>.
    </p>

    <h2>8. Children</h2>
    <p>
      The Site is not directed to anyone under 21. We do not knowingly collect information from
      minors.
    </p>

    <h2>9. International Users</h2>
    <p>
      The Site is operated from the United States. By using the Site, you consent to the transfer
      and processing of your information in the U.S.
    </p>

    <h2>10. Changes</h2>
    <p>
      We may update this Privacy Policy from time to time. The "Last updated" date above reflects
      the most recent revision.
    </p>

    <h2>11. Contact</h2>
    <p>
      Privacy questions: <a className="text-primary underline" href="mailto:privacy@cellsyncsolutions.com">privacy@cellsyncsolutions.com</a>.
    </p>
  </PolicyLayout>
);

const Privacy = () => {
  const { lang } = useLanguage();
  return lang === "es" ? <PrivacyEs /> : <PrivacyEn />;
};

export default Privacy;