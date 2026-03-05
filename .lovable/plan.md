

## Flipbook Expansion + Visual Resource Previews Higher on the Page

### What changes

**1. Add page 3 images for 3 resources (3 new assets)**

Generate/extract page 3 screenshots for Deal Making Dominance, 15 Sales Questions, and 5 Ways Contractors Destroy Authority. Save as `deal-making-p3.jpg`, `15-questions-p3.jpg`, `5-ways-p3.jpg` in `src/assets/resources/`.

**2. Update toolkit card data to include 3 pages**

Add the new page 3 imports to the `pages` arrays for those 3 resources. Sales Call Field Sheet stays at 1 page.

**3. Add purchase gate on the flipbook**

Update `ResourceFlipbook` component: when the user tries to navigate past the last visible page (clicks the "next" arrow on the final page), trigger a purchase modal instead of doing nothing. Add a new optional `onPurchasePrompt` callback prop. On the last page, show a subtle frosted overlay with a lock icon and "Purchase to unlock" text, making it clear there's more content gated behind the purchase.

**4. Create a purchase prompt modal**

A simple dialog component (using existing `Dialog` from radix) that says something like "Get the Full ALP Sales Toolkit" with a CTA button that triggers the existing `useCheckout` flow. This gets rendered in `Index.tsx` and passed as a callback to each flipbook.

**5. Generate cover mockup images for earlier on the page**

Create 3-4 styled cover mockup graphics (dark/gold branded, showing resource titles) using AI image generation. These will be placed as a visual "resource fan" or stacked preview earlier in the page — likely in the comparison block area or right after the Decision Ladder section — giving visitors an early visual hit of the tangible materials included.

**6. Add a "What's Included" visual strip**

Insert a new section between the Comparison Block (3.5) and the Course Trailer (4) — or between the Trailer and the Course Content section. This strip shows the cover mockups fanned/stacked at an angle with a short line like "Professional tools included with the course" and a subtle CTA. This gives the visual-first impression before they reach the detailed toolkit section further down.

### Technical details

- `ResourceFlipbook` gets two new optional props: `onPurchasePrompt?: () => void` and `gatedAfter?: number` (page index after which the gate appears, defaults to showing all pages)
- Purchase modal uses existing `Dialog` + `useCheckout` hook
- Cover mockups generated via AI image generation tool, saved as static assets
- New section in `Index.tsx` between sections 3.5 and 4, using the existing motion/fade-up patterns
- No database changes needed

