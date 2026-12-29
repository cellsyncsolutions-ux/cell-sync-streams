import { FlaskConical } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/i18n/LanguageContext";

const Footer = () => {
  const { t, lang } = useLanguage();
  return (
  <footer className="bg-navy text-navy-foreground mt-0">
    <div className="container py-14 grid md:grid-cols-4 gap-10 text-sm">
      <div className="md:col-span-2">
        <div className="flex items-center gap-2.5 mb-4">
          <span className="grid place-items-center h-10 w-10 rounded-md bg-primary">
            <FlaskConical className="h-5 w-5 text-primary-foreground" />
          </span>
          <span className="font-extrabold text-lg leading-tight text-primary">CELL SYNC<br/><span className="text-xs font-medium tracking-[0.2em] opacity-70 text-navy-foreground">SOLUTIONS</span></span>
        </div>
        <p className="opacity-85 max-w-md">{t("footer_tagline")}</p>
      </div>
      <div>
        <h4 className="font-bold uppercase tracking-wider mb-4 text-xs">{t("footer_shop")}</h4>
        <ul className="space-y-2 opacity-85">
          <li><Link to="/#shop">{t("footer_all")}</Link></li>
          <li><Link to="/?cat=Peptides#shop">{t("cat_peptides")}</Link></li>
          <li><Link to="/?cat=Blends#shop">{t("cat_blends")}</Link></li>
          <li><Link to="/?cat=BAC%20Water#shop">{t("cat_bac_water")}</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="font-bold uppercase tracking-wider mb-4 text-xs">{t("footer_support")}</h4>
        <ul className="space-y-2 opacity-85">
          <li><Link to="/test-results">{t("footer_coa")}</Link></li>
          <li><Link to="/faq">FAQ</Link></li>
          <li><Link to="/account">{t("footer_track")}</Link></li>
          <li><Link to="/contact">{t("footer_contact")}</Link></li>
          <li><Link to="/become-an-affiliate">{lang === "es" ? "Hazte afiliado" : "Become an affiliate"}</Link></li>
          <li><Link to="/research-library" className="hover:underline">Peptide Research Library</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="font-bold uppercase tracking-wider mb-4 text-xs">{t("footer_legal")}</h4>
        <ul className="space-y-2 opacity-85">
          <li><Link to="/terms" className="hover:underline">{t("footer_terms")}</Link></li>
          <li><Link to="/privacy" className="hover:underline">{t("footer_privacy")}</Link></li>
          <li><Link to="/refund-policy" className="hover:underline">{t("footer_refund")}</Link></li>
          <li><Link to="/shipping-policy" className="hover:underline">{t("footer_shipping")}</Link></li>
          <li><Link to="/compliance" className="hover:underline">{t("footer_compliance")}</Link></li>
        </ul>
      </div>
    </div>
    <div className="border-t border-navy-foreground/15">
      <div className="container py-8 text-xs opacity-80 space-y-3">
        <p>{t("footer_fda")}</p>
        <p>{t("footer_supplier")}</p>
        <p className="pt-3 border-t border-navy-foreground/15">© {new Date().getFullYear()} Cell Sync Solutions. {t("footer_rights")}</p>
      </div>
    </div>
  </footer>
  );
};

export default Footer;