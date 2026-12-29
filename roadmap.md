# Store error reporting
- [x] Connect Sentry, capture browser/render errors with privacy controls; live test event confirmed in Sentry and resolved, consent refusal and recovery screen verified, 57 tests passed. Publishing is required to enable this on the live store.

# Rewards helper
- [x] Add bilingual rewards AI helper on Rewards and Checkout; live English/Spanish AI explanations, signed-out denial, invalid/cross-shopper request rejection, failure fallback, phone layout, and 46 tests passed. Existing rewards rules and order pause unchanged.

# Marketing reminders
- [x] Connect missing order receipts; deploy and pass five checkout regression tests.
- [x] Real order, shipment, and back-in-stock sends to the approved test inbox accepted; three managed sent events recorded and website links checked.
- [x] Remove temporary order/request/admin role; BPC-157 stock restored to 20 per dosage (temporary shopper automatically removed).
- [x] Submit actual Klaviyo template test; live checkout consent/event accepted and saved-cart recovery verified.
- [x] User confirmed order receipt, shipment, and back-in-stock emails arrived in the approved inbox.
- [x] Owner confirmed cart-reminder inbox arrival on 2026-12-07 after the live four-hour delay; flow timing left unchanged.
- [x] Clear the temporary saved test cart/consent after confirmed reminder delivery.
- [x] Connect Klaviyo and check account access.
- [x] Add optional bilingual reminder consent and secure checkout/order events.
- [x] Configure draft abandoned-checkout flow with order-completion and empty-cart exclusion.
- [x] Test opt-in, event delivery, private saved-cart recovery, and checkout compatibility.
- [x] Use reminders@cellsyncsolutions.com as sender.
- [x] Activate delivery after Klaviyo sender verification and separate sending-domain setup (confirmed live in the preceding conversation).

# Approved shop improvements (payment checkout unchanged)
- [x] Check live stock and reject unavailable quantities atomically before accepting orders.
- [x] Add administrator-entered shipping tracking to accounts and fulfillment emails (render verified; no email sent).
- [x] Highlight the latest test-result PDF and allow batch number and test date entry.
- [x] Review phone shopping and fix confirmed layout or control issues.
- [x] Review Google discovery and correct confirmed public-page issues (foundations scan passed; page descriptions deduplicated, public titles added, protected rewards removed from sitemap).
- [x] Verify customer/admin flows and focused regression tests (test order/PDF removed; stock restored).

# Order process + shopping review (owner picked these)
- [x] Build a bilingual "What happens after you order" section on the home page; verified in English and Spanish.
- [x] Footer: category links now actually filter the shop (verified 4 blends / 18 peptides); "COAs & Test Results" relabeled "Products & test results"; mislabeled "FAQ" link to Compliance removed (Compliance already in Legal).
- [x] Refund link/route check: no mismatch — footer and route both use /refund-policy (earlier alarm was a wrong test URL).
- [x] Removed unused order-steps component that was never rendered and claimed cold-chain delivery and credential checks.
- [x] Research library outbound link: owner confirms it works on their computer and iPhone. The block page was Cloudflare's bot protection rejecting this sandbox's network, not a broken link. Left unchanged. Heads-up only: the address is a preview domain, so a published address would be safer if it ever moves.
- [x] Owner confirmed all home page claims are true; kept unchanged.
- [x] Translate Compliance, Terms, Privacy, Refund, Research Library, Rewards pages into Spanish.
- [x] Rewards page now explains the program to signed-out shoppers with a "Create a free account" call to action, instead of bouncing them to sign-in; signed-in balance, tiers, and activity verified unchanged.
- [x] Finished the first-time-shopper pass: product page, dosage dropdown, add to cart, cart, and checkout all work; checkout shows shipping form, coupon, points redemption, ZIP-based shipping, points to earn, and the research-use acknowledgment. Phone-sized home page and new section verified.
- [x] Owner informed that checkout requires an account; guest checkout was not requested, so left unchanged.
- [x] Owner's review-created saved marketing cart was already removed; confirmed absent during reminder-test cleanup.

# Meta website measurement
- [x] Keep Meta website tracking off as agreed after reviewing the uncategorized data source; use ad clicks and impressions only.

# Customer walkthrough fixes
- [x] Safe checkout return verified with original query parameters; confirmation-required signup verified with a simulated response, no email sent.
- [x] Spanish product, cart, account, checkout, and password screens verified in the browser.
- [x] Labeled shipping fields and named 44px cart controls verified on a phone-sized screen.
- [x] PDF loading/error/missing-result messages, retry, and public PDF opening verified; adding missing PDFs explicitly deferred by owner.
- [x] New orders paused in checkout and on the server; forced form submission and direct order requests rejected with carts intact.

# Competitor-driven improvements (owner approved all)
- [x] Quick search (Ctrl K) in the menu
- [x] Shop sort (price, price per mg, name), in-stock filter, URL-saved filters
- [x] Product cards: purity badge, test-results tag, price per mg, size picker with one-tap add
- [x] Trust bar update
- [x] Test results library page + scrolling recent-results strip
- [x] Deals banner with countdown, editable at Admin → Deals banner
- [x] Phone sticky add-to-cart, recently viewed
- [x] FAQ page
- [x] Bundle deal: any 4 different products = 15% off (not combined with coupons)

# Affiliates
- [x] Affiliate dashboard at /affiliate: owner sees everyone, each affiliate sees only their own codes, sales and commission.
- [x] Commission on product sales after discounts (no shipping), canceled/refunded excluded, rate saved per order, credit decided from the coupon used.
- [x] Turning an affiliate off turns their codes off; affiliates page controls named for screen readers.
- [x] Owner approved requiring email confirmation for new shoppers and affiliates; automatic confirmation disabled in Lovable Cloud.
- [ ] Not yet checkable while orders are paused: a real order crediting an affiliate end to end (including the sale email, first-order-only refusal and the no-commission-on-own-order rule on a saved order).

# Launch fixes and additions (owner approved all except payments)
- [x] Phone layout of Affiliates & coupons and Inventory; shared admin menu with QR codes and Messages; tab titles; named inventory boxes.
- [x] Resend confirmation email; bilingual not-found page; Account typo; "Order again" at today's prices.
- [x] Browser-tested resend confirmation (notice, rate-limit message, live request), "Order again" and application approve/decline; "Order again" now never adds more than the stock on hand.
- [x] Library links on product pages and About now open the store's own Research Library page (owner gave cellsyncsolutions.com). The one button on that page still opens the outside library address.
- [x] Affiliate payouts with balance owed, invite email, last-month summary email (sent by button), share link + QR, own-code rule (discount, no commission), first-order-only switch, sale email, public application page with approve/decline.
- [x] Contact page with stored messages, admin inbox and owner email. Product ratings shown once rated orders exist.
- [x] Owner decisions: discounts stay as they are; guest checkout is built together with payments.
- [ ] Guest checkout — waits for payments/reopening orders.
- [ ] Needs owner content: test-result PDFs for 18 products; a deal for the banner; the two affiliates without accounts need an invite (owner presses Send invite).
- [ ] Search visibility review (only the two new public pages were added to the sitemap).

# BAC Water
- [x] BAC Water product and category ($5 / $10), drop-down on every peptide (3ml free, 10ml +$5.50), excluded from the 4-product deal (owner confirmed).
- [ ] Needs owner content: BAC Water photo, test results, and stock counts in Inventory (orders with water are refused until counts are entered).
