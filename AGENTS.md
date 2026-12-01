# Project rules

- stripe-webhook must decide site ownership (metadata.source / metadata.course_id / allowed price ids) before any DB access or email — the Stripe account is shared with other ALP apps.
- create-checkout tags every session and payment intent with metadata.source = "alpsalestraining" — that is the webhook's primary ownership marker.
- Purchase receipts and admin notices use Stripe's real line items and totals, never hardcoded amounts — prices and coupons change.
- If the purchase DB write fails, send only the owner alert (no customer emails) and return 500 so Stripe retries — never tell a customer they have access that wasn't saved.
- send-purchase-emails only accepts `Bearer <SUPABASE_SERVICE_ROLE_KEY>` (or optional INTERNAL_EMAIL_SECRET), compared in constant time — it can email anyone, so it must never be publicly callable; keep verify_jwt = false because the anon key is also a JWT.
- create-checkout only accepts upsell_price_id values from its bump-price allowlist (proposal kit, live Q&A) and rejects others with 400 before any Stripe call — the Stripe account is shared, so arbitrary prices must not be sellable here.
- send-one-off-email uses the same internal-only auth as send-purchase-emails (service role or optional INTERNAL_EMAIL_SECRET, constant-time) — it sends arbitrary mail from our domain, so it must never be an open relay.
