import { Link, NavLink } from "react-router-dom";
import { Helmet } from "react-helmet-async";

const LINKS: [string, string][] = [
  ["/admin/fulfillment", "Packing"],
  ["/admin/orders", "Orders"],
  ["/admin/customers", "Customers"],
  ["/admin/inventory", "Inventory"],
  ["/admin/analytics", "Analytics"],
  ["/admin/affiliates", "Affiliates & coupons"],
  ["/affiliate", "Affiliate dashboard"],
  ["/admin/messages", "Messages"],
  ["/admin/promo", "Deals banner"],
  ["/admin/qr-codes", "QR codes"],
  ["/admin", "SMS settings"],
];

/** One menu shared by every admin page, plus the browser tab title. */
const AdminNav = ({ title }: { title: string }) => (
  <>
    <Helmet>
      <title>{title} | Admin | Cell Sync Solutions</title>
      <meta name="robots" content="noindex" />
    </Helmet>
    <nav aria-label="Admin" className="mb-6 print:hidden">
      <Link to="/" className="text-sm text-muted-foreground hover:text-primary">← Store</Link>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {LINKS.map(([to, label]) => (
          <li key={to}>
            <NavLink
              to={to}
              end
              className={({ isActive }) =>
                `inline-flex min-h-9 items-center rounded-md border px-3 text-sm font-medium transition-smooth ${isActive ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary"}`}
            >
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  </>
);

export default AdminNav;
