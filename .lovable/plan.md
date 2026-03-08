

## Version B "Aggressive Squeeze" — Funnel Restructure

Implementing the Version B layout from your mockups. One file change: `src/pages/FifteenQuestions.tsx`.

### Above the Fold (mobile-first, no scroll needed)
1. **"FREE DOWNLOAD"** tag line
2. **Headline** — same text, tighter spacing
3. **Gold proof line** — "$2.5B+ closed · 1,000+ contractors trained" (single line, replaces the longer subheadline)
4. **Form** — name + email inputs
5. **CTA button** — "Get the 15 Questions Free →" (new copy)
6. **Micro-copy** — "Instant download · No spam"

**Removed from above the fold:** video, stars/checkmarks proof bar, qualifier subheadline ("For Contractors Selling $50K–$200K..."). All pushed below.

### Below the Fold (scroll content)
1. **"Inside the Free Download"** section with updated bullets:
   - The discovery framework that positions you as the expert from the first conversation
   - Uncover the real reason homeowners want the project — sell to emotion, not budget
   - Questions that make homeowners sell themselves on the premium option
   - Eliminate price objections before they come up by reframing value early
2. **Stats bar** — $2.5B+ / 1,000+ / 20+ (kept as-is)
3. **Lead testimonial** — the $180K pool contractor quote from the mockup, presented prominently
4. **Repeat CTA** — "Get the 15 Questions Free →" button + micro-copy again
5. **Remaining testimonials** — existing two testimonials kept
6. **Video** — moved here, below everything else (still available for engaged scrollers)

### Desktop behavior
- PDF mockup still shows on the right column on `lg:` screens
- Left column follows the same Version B order

### What stays the same
- Form submission logic, Supabase insert, edge function calls — untouched
- QuickVideo component — just relocated lower
- Page wrapper, logo bar, footer credit — unchanged

