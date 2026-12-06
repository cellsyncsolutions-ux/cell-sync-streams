# Marketing reminders
- [x] Connect missing order receipts; deploy and pass five checkout regression tests.
- [x] Real order, shipment, and back-in-stock sends to the approved test inbox accepted; three managed sent events recorded and website links checked.
- [x] Remove temporary order/request/admin role; BPC-157 stock restored to 20 per dosage (temporary shopper automatically removed).
- [x] Submit actual Klaviyo template test; live checkout consent/event accepted and saved-cart recovery verified.
- [x] User confirmed order receipt, shipment, and back-in-stock emails arrived in the approved inbox.
- [ ] Confirm cart-reminder inbox arrival; the immediate template test has not been reported received.
- [ ] Verify delayed live cart reminder after four hours from 2026-12-06 23:46 UTC; then clear the test saved cart/consent. Blocked on the live delay and inbox confirmation; flow timing left unchanged.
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
- [ ] Home page claims awaiting owner confirmation: "5,000+ happy customers", "≥99% verified purity", cGMP/ISO-certified facilities, cold-chain / temperature-controlled packaging.
- [x] Rewards page now explains the program to signed-out shoppers with a "Create a free account" call to action, instead of bouncing them to sign-in; signed-in balance, tiers, and activity verified unchanged.
- [x] Finished the first-time-shopper pass: product page, dosage dropdown, add to cart, cart, and checkout all work; checkout shows shipping form, coupon, points redemption, ZIP-based shipping, points to earn, and the research-use acknowledgment. Phone-sized home page and new section verified.
- [ ] Note for owner: checkout requires an account — a signed-out shopper clicking Checkout is sent to sign-in first. Left as is; tell me if you want guest checkout instead.
- [ ] Remove the owner's test row from saved marketing carts after the delayed reminder check (created by this review at 23:57 UTC).