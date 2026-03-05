

## Current Flow Analysis

Here's what happens today:

1. **Signup** → user is auto-logged in → redirected to `/library`
2. **Library** → shows "Your Courses" (purchased) and "Explore More" (unpurchased)
3. **If no purchases** → Library shows all courses under "Available Courses" with a "Start Course" button
4. **Clicking a course** → goes to `/course/:courseId` (CoursePlayer) which shows the free preview lesson, with locked lessons requiring purchase

**The flow already works correctly.** A user who creates an account without purchasing lands in the Library, sees the course listed under "Available Courses," clicks it, and enters the CoursePlayer where only the free preview is accessible. Locked lessons show a lock icon and trigger an upsell prompt. The video paywall kicks in at 5:19.

The user **does not** get full course access just by creating an account — that's gated by the `user_purchases` table and RLS.

### Potential Improvements

The Library page for a non-purchaser feels a bit empty and doesn't do a great job selling. Right now it just shows a card with "Start Course" which takes them to the player. There's no purchase CTA directly in the Library.

**Recommended enhancement:** When a user has no purchases, show a more compelling Library experience — a prominent upsell banner or card with pricing and a direct "Buy Now — $297" button, so they don't have to navigate into the course player just to find the purchase option.

### Plan

1. **Update Library page** — When the user has no purchases, display a hero-style upsell card at the top with course details, price, and a "Buy Now — $297" button (using `useCheckout`), plus the existing "Watch Free Preview" link
2. **Keep existing course cards** below as secondary navigation

This is a single-file change to `src/pages/Library.tsx`.

