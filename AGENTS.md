# Project rules

- stripe-webhook must decide site ownership (metadata.source / metadata.course_id / allowed price ids) before any DB access or email — the Stripe account is shared with other ALP apps.
- create-checkout tags every session and payment intent with metadata.source = "alpsalestraining" — that is the webhook's primary ownership marker.
- Purchase receipts and admin notices use Stripe's real line items and totals, never hardcoded amounts — prices and coupons change.
- If the purchase DB write fails, send only the owner alert (no customer emails) and return 500 so Stripe retries — never tell a customer they have access that wasn't saved.
