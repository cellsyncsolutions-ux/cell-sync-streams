# Project rules
- Back-in-stock emails are sent by the admin-only `notify-back-in-stock` function when an admin makes an item available; shoppers only insert into `back_in_stock_requests`. Why: keeps sending server-side and one-time per request.
- Abandoned-cart reminders use Klaviyo through the server-only marketing-cart function and an optional checkout consent; order emails keep Lovable Emails. Why: separates marketing delivery and never subscribes customers implicitly.
- Saved marketing carts are readable only by their owner and writable only by the service role; recovery uses current catalog prices. Why: protects shopper data and prevents stale-price restoration.
- Per-page titles/JSON-LD use react-helmet-async in page components; sitewide tags stay in index.html. Why: SPA has no SSR.
- public/sitemap.xml is hand-edited: add new public routes and products to it. Why: no generator script.
- CSV exports go through src/lib/csv.ts, which neutralizes spreadsheet formulas. Why: customer text lands in admin spreadsheets.
- Stock is decremented by a trigger on order_items insert and restored when an order becomes canceled/refunded; order_items.product_id is "<product>::<variant>". Why: counts stay accurate without admin edits.
- Low-stock emails go only to the fixed owner address via `low-stock-alert`, invoked after checkout. Why: buyers must never choose the recipient.
- Checkout holds a synchronous submission guard through successful confirmation and runs marketing completion in the background. Why: repeated submissions and slow marketing requests must not create duplicate orders.
