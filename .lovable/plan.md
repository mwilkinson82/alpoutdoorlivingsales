

## Plan: Rich Order Bump Modal for All Purchase Points

### What We're Building

A new **Order Bump Modal** that pops up whenever someone clicks "Buy Now" anywhere on the site. Instead of going straight to Stripe, they see a polished modal that showcases the Proposal Template Kit with a visual preview of the PDF overview, a list of what's included, and a checkbox to add it for $47.

### Where It Appears

Every "Buy Now" click across the site will open this modal instead of going directly to Stripe:
- **Homepage** — both hero and bottom CTA buttons (2 locations)
- **PurchasePromptModal** — the modal that appears when locked content is clicked
- **Course Player** — the buy button for non-purchasers
- **Library page** — if applicable

### What the Modal Looks Like

```text
┌──────────────────────────────────────────────┐
│  Your Order Summary                          │
│                                              │
│  ☑ Outdoor Living Sales Course ......... $297│
│                                              │
│  ┌────────────────────────────────────────┐   │
│  │ ✅ ADD: ALP Proposal Template Kit $47 │   │
│  │                                        │   │
│  │  [PDF Preview    ]  • Kit Overview     │   │
│  │  [Thumbnail      ]  • Comprehensive    │   │
│  │  [of the kit     ]    Proposal         │   │
│  │  [overview PDF   ]  • Tiered Pricing   │   │
│  │                     • Scope & Vision   │   │
│  │                     • Cover Letter     │   │
│  │                     • Warranty & Terms  │   │
│  │                                        │   │
│  │  "38+ pages of conversion-focused      │   │
│  │   proposal templates..."               │   │
│  └────────────────────────────────────────┘   │
│                                              │
│  ─────────────────────────────────────────── │
│  Total: $297  (or $344 with kit)             │
│                                              │
│  [ Proceed to Checkout — $297/$344 ]         │
│                                              │
│  Watch free preview first →                  │
└──────────────────────────────────────────────┘
```

The kit section has the dashed gold border, a thumbnail of the Kit Overview PDF cover, and a checklist of all 6 templates. Checking the box updates the total and CTA dynamically.

### Technical Changes

1. **New file: `src/components/OrderBumpModal.tsx`**
   - Dialog modal with order summary, rich Proposal Kit showcase (thumbnail image + file list + description), checkbox, dynamic pricing, and CTA
   - Uses the existing `useCheckout` hook — calls `startCheckout(email, includeProposalKit)`
   - Accepts optional `email` prop for logged-in users

2. **Update `src/pages/Index.tsx`**
   - Replace both `startCheckout()` calls with opening the OrderBumpModal
   - Add state and render the modal

3. **Update `src/components/PurchasePromptModal.tsx`**
   - Embed the order bump content (kit checkbox + preview) directly into this existing modal instead of having two modals stack

4. **Update `src/pages/CoursePlayer.tsx`**
   - Replace direct `startCheckout()` calls with opening the OrderBumpModal

5. **No backend changes needed** — `useCheckout` and `create-checkout` already support `includeProposalKit`

### Kit Preview Asset
We'll use the existing `ALP_Proposal_Template_Kit_Overview.pdf` cover. We can either reference it from `/resources/proposal-kit/` as a static asset or generate a thumbnail. The simplest approach is to add a static JPG thumbnail of the kit overview cover (similar to the resource covers already in `src/assets/resources/`).

