import { Link } from "react-router-dom";
import { useLanguage } from "@/i18n/LanguageContext";
import PolicyLayout from "./PolicyLayout";
import ShippingEs from "./es/ShippingEs";

const ShippingEn = () => (
  <PolicyLayout title="Shipping Policy" lastUpdated="December 17, 2026">
    <p>
      This policy explains where we ship, available USPS services, order processing times, tracking,
      and what to do if a shipment has a problem.
    </p>

    <h2>1. Shipping Destinations</h2>
    <ul>
      <li>We currently ship within the United States only.</li>
      <li>We do not ship to addresses where receipt or use of these materials would violate local, state, or federal law.</li>
      <li>We may decline or reroute a shipment because of compliance, carrier, or destination restrictions.</li>
      <li>Please provide a complete, accurate, and secure delivery address before submitting an order.</li>
    </ul>

    <h2>2. Order Processing</h2>
    <p>
      In-stock items leave our U.S. facility within <strong>24 hours or the next business day</strong>.
      Carrier transit estimates begin after shipment and are separate from order processing time.
    </p>
    <p>
      Products marked Coming Soon or unavailable are not currently available to purchase. Any delay
      caused by inventory, compliance review, or an address issue may affect dispatch time.
    </p>

    <h2>3. USPS Shipping Options</h2>
    <ul>
      <li><strong>USPS Ground Advantage:</strong> estimated 2–5 business days.</li>
      <li><strong>USPS Priority Mail:</strong> estimated 1–3 business days.</li>
      <li><strong>USPS Priority Mail Express:</strong> 1–2 days, guaranteed.</li>
    </ul>
    <p>
      Except for any guarantee expressly included with Priority Mail Express, delivery estimates are
      not guaranteed. Weather, holidays, carrier disruptions, and incorrect address information can
      delay delivery.
    </p>

    <h2>4. Shipping Costs & Free Shipping</h2>
    <ul>
      <li>Shipping prices are calculated at checkout using your destination ZIP code.</li>
      <li>USPS Ground Advantage is free when the merchandise total is <strong>$200 or more after discounts and redeemed points</strong>.</li>
      <li>When free Ground Advantage applies, Priority Mail and Priority Mail Express remain available at their quoted prices.</li>
      <li>The selected service and shipping charge appear in the order summary.</li>
    </ul>

    <h2>5. Tracking Your Order</h2>
    <p>
      All orders ship with tracking. When we mark your order fulfilled, we send a shipping email with
      your tracking link. You can also find available tracking details in your <Link className="text-primary underline" to="/account">account order history</Link>.
    </p>

    <h2>6. Address Changes & Delivery Problems</h2>
    <ul>
      <li>Email us immediately if your shipping address is wrong. Include your order number and the corrected address. Changes cannot be guaranteed after an order is submitted and are not possible after shipment.</li>
      <li>For a delayed package, check the carrier tracking first, then contact us if the tracking stops updating or the package does not arrive.</li>
      <li>For damaged, defective, or incorrect items, notify us within <strong>3 business days of delivery</strong> and include your order number and clear photos of the product, packaging, and shipping label.</li>
      <li>Once a carrier marks a package delivered, we are not responsible for theft or loss. We will assist with carrier claims when possible.</li>
    </ul>
    <p>
      See our <Link className="text-primary underline" to="/refund-policy">Refund &amp; Return Policy</Link> for complete damage, return, refund, and lost-package terms.
    </p>

    <h2>7. Research Use Only</h2>
    <p>
      Every product is supplied for laboratory research use only. Products are not for human or
      veterinary use, consumption, or administration. We cannot provide usage, dosing, or administration advice.
    </p>

    <h2>8. Contact</h2>
    <p>
      Shipping questions: <a className="text-primary underline" href="mailto:support@cellsyncsolutions.com">support@cellsyncsolutions.com</a>. Please include your order number when one is available.
    </p>
  </PolicyLayout>
);

const Shipping = () => {
  const { lang } = useLanguage();
  return lang === "es" ? <ShippingEs /> : <ShippingEn />;
};

export default Shipping;
