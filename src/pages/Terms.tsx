import { useLanguage } from "@/i18n/LanguageContext";
import TermsEs from "./es/TermsEs";
import PolicyLayout from "./PolicyLayout";

const TermsEn = () => (
  <PolicyLayout title="Terms of Service" lastUpdated="May 6, 2026">
    <p>
      Welcome to Cell Sync Solutions ("Company," "we," "us," or "our"). These Terms of Service ("Terms")
      govern your access to and use of cellsyncsolutions.com (the "Site") and any products purchased
      through it. By accessing the Site, creating an account, or placing an order, you agree to be
      bound by these Terms.
    </p>

    <h2>1. Research Use Only</h2>
    <p>
      All products sold by Cell Sync Solutions are sold strictly <strong>for in-vitro laboratory
      research and development purposes only</strong>. Products are <strong>not</strong> intended
      for human consumption, in-vivo use, food, drug, cosmetic, household, agricultural, or
      veterinary applications. Products are not approved by the U.S. Food and Drug Administration
      and have not been evaluated for safety or efficacy in humans or animals.
    </p>

    <h2>2. Eligibility</h2>
    <ul>
      <li>You must be at least 21 years of age to access the Site or place an order.</li>
      <li>You must be a qualified researcher, licensed professional, or representative of a research institution.</li>
      <li>You represent that you will use products solely for lawful research purposes in compliance with all applicable federal, state, and local laws.</li>
    </ul>

    <h2>3. Account Registration</h2>
    <p>
      You are responsible for maintaining the confidentiality of your account credentials and for all
      activity that occurs under your account. Notify us immediately of any unauthorized access. We
      may suspend or terminate accounts that violate these Terms.
    </p>

    <h2>4. Orders, Pricing & Payment</h2>
    <ul>
      <li>All prices are listed in U.S. dollars and are subject to change without notice.</li>
      <li>We reserve the right to refuse, cancel, or limit any order at our sole discretion, including for suspected fraud, compliance concerns, or stock availability.</li>
      <li>Payment is due in full at checkout. Charges appear on your statement under a descriptor disclosed during checkout.</li>
    </ul>

    <h2>5. Loyalty Points</h2>
    <p>
      Reward points are earned at a rate of 20 points per $1 spent on eligible purchases (after
      discounts and excluding shipping/taxes). Points have no cash value, are non-transferable, and
      may be revoked in the event of cancellation, refund, chargeback, or fraud. Points expire 24
      months after the most recent account activity.
    </p>

    <h2>6. Prohibited Use</h2>
    <ul>
      <li>Reselling products to consumers or for human/animal consumption.</li>
      <li>Misrepresenting the intended use of products to circumvent these Terms.</li>
      <li>Using the Site to violate any law or third-party right.</li>
    </ul>

    <h2>7. Disclaimers & Limitation of Liability</h2>
    <p>
      The Site and all products are provided "AS IS" and "AS AVAILABLE" without warranties of any
      kind, express or implied. To the maximum extent permitted by law, Cell Sync Solutions shall
      not be liable for any indirect, incidental, special, consequential, or punitive damages, or
      any loss of profits or revenues, arising from your use of products or the Site. Our total
      liability for any claim shall not exceed the amount you paid for the product giving rise to
      the claim.
    </p>

    <h2>8. Indemnification</h2>
    <p>
      You agree to indemnify and hold harmless Cell Sync Solutions, its officers, employees, and
      affiliates from any claims, damages, or expenses arising out of your misuse of products,
      violation of these Terms, or violation of any law or third-party right.
    </p>

    <h2>9. Governing Law</h2>
    <p>
      These Terms are governed by the laws of the United States and the State of Delaware, without
      regard to conflict-of-law principles. Any dispute shall be resolved by binding arbitration in
      Delaware, except that either party may seek injunctive relief in court.
    </p>

    <h2>10. Changes to These Terms</h2>
    <p>
      We may update these Terms at any time. Continued use of the Site after changes are posted
      constitutes acceptance of the revised Terms.
    </p>

    <h2>11. Contact</h2>
    <p>
      Questions about these Terms? Email <a className="text-primary underline" href="mailto:support@cellsyncsolutions.com">support@cellsyncsolutions.com</a>.
    </p>
  </PolicyLayout>
);

const Terms = () => {
  const { lang } = useLanguage();
  return lang === "es" ? <TermsEs /> : <TermsEn />;
};

export default Terms;