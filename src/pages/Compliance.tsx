import { useLanguage } from "@/i18n/LanguageContext";
import ComplianceEs from "./es/ComplianceEs";
import PolicyLayout from "./PolicyLayout";

const ComplianceEn = () => (
  <PolicyLayout title="Compliance" lastUpdated="August 18, 2026">
    <p>
      Cell Sync Solutions operates with a strict compliance framework designed to ensure every product
      is sold only for legitimate research and laboratory use. This page outlines the standards,
      restrictions, and obligations that govern our catalog, our customers, and every order placed
      through our platform.
    </p>

    <h2>1. Research Use Only</h2>
    <p>
      All products listed on this site are sold strictly for <strong>in-vitro laboratory research and
      development</strong>. They are intended exclusively for qualified researchers, laboratories,
      and institutions conducting controlled scientific investigations.
    </p>
    <p>
      Our products are <strong>not</strong> intended for human or veterinary consumption, administration,
      diagnosis, treatment, prevention, or mitigation of any disease or condition. They are not
      foods, drugs, cosmetics, dietary supplements, or medical devices. They have not been evaluated
      by the U.S. Food and Drug Administration for safety or efficacy in humans or animals.
    </p>

    <h2>2. Prohibited Uses</h2>
    <p>
      By using this site and purchasing our products, you confirm that you will not use them for any
      prohibited purpose, including but not limited to:
    </p>
    <ul>
      <li>Human consumption, administration, or self-experimentation.</li>
      <li>Veterinary diagnosis, treatment, or prevention of disease.</li>
      <li>Manufacturing food, drugs, cosmetics, or supplements for human or animal use.</li>
      <li>Resale, redistribution, or repackaging for consumer or unlicensed end-use.</li>
      <li>Any use that violates federal, state, local, or international law.</li>
    </ul>
    <p>
      We reserve the right to cancel any order, suspend any account, or refuse future service if we
      suspect a product is being purchased for a prohibited or unlawful purpose.
    </p>

    <h2>3. Qualified Purchasers</h2>
    <p>
      To place an order, you must:
    </p>
    <ul>
      <li>Be at least 21 years of age.</li>
      <li>Represent a legitimate research entity, laboratory, educational institution, or licensed professional organization.</li>
      <li>Have the legal authority and technical competency to handle research compounds safely.</li>
      <li>Agree to use every product only for lawful, controlled research purposes.</li>
    </ul>
    <p>
      We may request institutional or professional verification before processing an order. Failure to
      provide satisfactory documentation may result in order cancellation.
    </p>

    <h2>4. Product Classification</h2>
    <p>
      Products sold by Cell Sync Solutions are classified as research reference materials and chemical
      supplies. They are not finished pharmaceuticals, approved therapeutics, or compounding
      ingredients for clinical use.
    </p>
    <p>
      Product labels, descriptions, and certificates of analysis are provided for research reference
      only and do not constitute instructions for use, dosing guidance, or medical advice.
    </p>

    <h2>5. Testing & Quality</h2>
    <p>
      We work with manufacturing partners who follow documented quality control protocols. Each batch
      is analyzed for identity and purity using methods such as reverse-phase high-performance liquid
      chromatography (HPLC) and mass spectrometry (MS) where applicable.
    </p>
    <p>
      Specifications, including purity percentages, are reported on a per-batch basis through the
      accompanying Certificate of Analysis (COA). Results are tied to a specific lot number and are
      not a blanket guarantee for future batches.
    </p>

    <h2>6. COA Documentation</h2>
    <p>
      A Certificate of Analysis is available for each product lot and can be accessed through the
      product page or by contacting our support team. COAs are provided for research verification
      and traceability only.
    </p>
    <p>
      If a COA is missing, unclear, or requires additional clarification, please reach out to us
      directly and we will assist with the request in a timely manner.
    </p>

    <h2>7. Shipping Restrictions</h2>
    <p>
      We ship research products in compliance with applicable shipping regulations for laboratory
      chemicals. Items are packaged in temperature-controlled materials to preserve stability during
      transit.
    </p>
    <p>
      We currently ship within the United States. We do not ship to addresses where receipt or use of
      these materials would violate local, state, or federal law. We reserve the right to decline or
      reroute shipments based on compliance, carrier, or destination restrictions.
    </p>

    <h2>8. Customer Attestation</h2>
    <p>
      At checkout, every customer must acknowledge and confirm that:
    </p>
    <ul>
      <li>The products are being purchased for legitimate research and laboratory purposes only.</li>
      <li>The products are not intended for human or veterinary use, consumption, or administration.</li>
      <li>The purchaser has read, understood, and agrees to the Terms of Service, Privacy Policy, and this Compliance page.</li>
      <li>The purchase and intended use comply with all applicable laws and regulations.</li>
    </ul>
    <p>
      Orders cannot be completed without this attestation. Any false or misleading representation may
      result in cancellation, account suspension, and forfeiture of loyalty points.
    </p>

    <h2>9. Reporting Unauthorized Use</h2>
    <p>
      If you become aware of any person, website, or entity offering or using our products for
      unauthorized, unlawful, or non-research purposes, please report it immediately to our compliance
      team.
    </p>
    <p>
      Reports may be submitted by email to{" "}
      <a className="text-primary underline" href="mailto:compliance@cellsyncsolutions.com">
        compliance@cellsyncsolutions.com
      </a>
      . We review all reports confidentially and take appropriate action when warranted.
    </p>

    <h2>10. Contact Compliance</h2>
    <p>
      For compliance-related questions, documentation requests, or account verification matters,
      please contact us:
    </p>
    <ul>
      <li>
        Email:{" "}
        <a className="text-primary underline" href="mailto:compliance@cellsyncsolutions.com">
          compliance@cellsyncsolutions.com
        </a>
      </li>
      <li>Business hours: Monday – Friday, 9:00 AM – 5:00 PM CST</li>
    </ul>
    <p>
      We aim to respond to all compliance inquiries within one to two business days.
    </p>
  </PolicyLayout>
);

const Compliance = () => {
  const { lang } = useLanguage();
  return lang === "es" ? <ComplianceEs /> : <ComplianceEn />;
};

export default Compliance;
