

## Gate Discord Community Behind Purchase

**Changes:**

1. **`src/components/UpsellSidebar.tsx`** — Add `hasPurchased`, `onCheckout`, and `checkoutLoading` props. Update the "Join Now" button:
   - Purchased: opens `https://discord.gg/y9tkaBmq` in a new tab
   - Not purchased: triggers checkout flow

2. **`src/pages/CoursePlayer.tsx`** — Pass `hasPurchased`, `startCheckout`, and `checkoutLoading` to all three `UpsellSidebar` renders (desktop, mobile overlay).

