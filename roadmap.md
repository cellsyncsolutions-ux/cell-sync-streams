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
- [x] Owner chose Facebook/Instagram only and authorized adding the Meta tracker; Google Ads remains unconnected.
- [x] Verified the saved pixel, empty event statistics, no custom conversions, advertising-and-analytics data use, and automatic matching disabled.
- [x] Owner chose the regional consent prompt; implemented bilingual separate analytics/advertising choices, permanent Cookie settings, privacy-page reading access, Global Privacy Control and on-device consent history. Meta remains disabled pending category verification.
- [x] Consent verified with 10 passing tests and desktop/phone browser checks: regional display, accept/reject, privacy access, withdrawal across tabs, not-found settings and Global Privacy Control. Both privacy languages updated; preview build OK. Not published.
- [ ] Verify Events Manager data source category/restrictions; owner supplied general Meta Business Tools Terms on 2026-12-13, but no category/restriction settings. Confirmed requirements recorded in the measurement brief, including the sensitive-information prohibition, notice/opt-out links, verifiable consent where required, and stated retention. Meta remains disabled; exact Settings evidence still needed.
- [ ] Install only eligible measurement, update bilingual privacy disclosures, and test consent, withdrawal, duplicate prevention, and successful outcomes; consent is implemented, but installation is blocked on the missing category/restriction evidence. No website data has been sent to Meta.
- [ ] Verify provider event receipt and published installation; no attribution or purchase optimization has been established.