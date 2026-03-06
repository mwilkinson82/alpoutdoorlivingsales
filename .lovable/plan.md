

# Lead Magnet Funnel — Full Build Plan

## Key Decisions from This Conversation

1. **URLs are lead-magnet-specific**: `/fifteenquestions` (not `/free-guide`), `/fifteenquestions-thankyou` (not `/thank-you`)
2. **Enrollment page** (`/enroll`) pulls structure from the existing homepage
3. **Kajabi uses OAuth** (client_id + client_secret), not a simple API key — we need to add `KAJABI_CLIENT_ID` and `KAJABI_CLIENT_SECRET` as secrets in this project, matching what the ALP Site project uses
4. **Two order bump products**:
   - **ALP Proposal Template Kit** — $47 (checkbox on checkout)
   - **Live Q&A Group Call with Marshall (April)** — $197 (post-purchase upsell page)
5. The objection playbook idea is dropped since that content is already in the course

---

## Build Order (7 deliverables)

### 1. Create `leads` database table
- Columns: `id`, `name`, `email`, `source` (e.g. `"fifteenquestions"`), `utm_source`, `utm_medium`, `utm_campaign`, `opted_in_at` (default `now()`), `converted` (boolean, default `false`)
- RLS: anonymous insert allowed, select/update/delete restricted

### 2. Build `/fifteenquestions` opt-in page
- Distraction-free layout (no site nav or footer)
- Headline: "The 15 Questions That Separate $35K Contractors From $140K Contractors"
- PDF mockup image (using existing `cover-15-questions.jpg`), 3-4 bullet points
- Name + email form → saves to `leads` table with `source: "fifteenquestions"` → calls edge function → redirects to `/fifteenquestions-thankyou`
- Credibility bar with Marshall's stats
- Captures UTM params from URL

### 3. Build `/fifteenquestions-thankyou` page
- Confirms PDF delivery ("Check your inbox")
- Embeds Marshall welcome video (Cloudflare Stream)
- "Watch Free Preview" button → links to course player
- Same distraction-free layout

### 4. Create `push-to-kajabi` edge function
- Reuses the OAuth client credentials flow from the ALP Site project (`getKajabiAccessToken`, `getKajabiSiteId`, `createOrUpdateKajabiContact`)
- Receives `name`, `email`, `tag` (e.g. `alp-fifteen-questions`)
- Creates/updates contact in Kajabi with the tag so they enter the correct drip sequence
- Also sends PDF delivery email via Resend (already have key)
- **Requires**: `KAJABI_CLIENT_ID` and `KAJABI_CLIENT_SECRET` added as secrets — I'll prompt you for these before building

### 5. Build `/enroll` enrollment page
- Stripped-down sales page for warm leads from Kajabi nurture emails
- Pulls structure from the homepage: hero → problem block → Decision Ladder → comparison → benefits → toolkit preview → testimonials → CTA
- Condensed version — assumes they know Marshall, focuses on offer and price
- Uses existing `useCheckout` for the $297 Stripe flow
- Includes the $47 Proposal Template Kit as a checkbox order bump

### 6. Create Stripe products for order bumps
- **ALP Proposal Template Kit** — $47 one-time (added as optional line item in checkout)
- **Live Q&A Group Call with Marshall** — $197 one-time (separate payment on post-purchase upsell page)
- Modify `create-checkout` to accept an optional `include_proposal_kit: boolean` flag and add the second price ID as a line item

### 7. Build post-purchase upsell page
- Shown after payment success, before redirect to course
- One-time offer for the Live Q&A Group Call with Marshall — $197
- "No thanks, take me to the course" skip link
- Uses a separate Stripe checkout session for the upsell

---

## New Routes Summary
| Route | Purpose |
|---|---|
| `/fifteenquestions` | Lead magnet opt-in |
| `/fifteenquestions-thankyou` | Post-opt-in confirmation |
| `/enroll` | Warm-lead sales page |

## Secrets Needed
- `KAJABI_CLIENT_ID` — from your Kajabi developer settings
- `KAJABI_CLIENT_SECRET` — from your Kajabi developer settings

## Files to Create/Modify
- **New**: `src/pages/FifteenQuestions.tsx`, `src/pages/FifteenQuestionsThankYou.tsx`, `src/pages/Enroll.tsx`
- **New**: `supabase/functions/push-to-kajabi/index.ts`
- **Modify**: `src/App.tsx` (add routes), `supabase/functions/create-checkout/index.ts` (order bump support), `supabase/config.toml` (new function config), `src/pages/PaymentSuccess.tsx` (upsell flow)
- **Migration**: Create `leads` table + RLS policies

