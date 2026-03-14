

# Replace DOCX Templates with Google Docs Links

## The Problem
DOCX templates don't render consistently across Mac/Windows/Pages/Word. You've recreated them in Google Docs and need to swap out the delivery method.

## Recommended Approach: "Make a Copy" Links

Google Docs supports a special URL format: replace `/edit` with `/copy`. When someone clicks it, Google prompts them to save a copy to their own Google Drive. This is the industry standard for digital product delivery via Google Docs.

**On link sharing risk:** There's no bulletproof way to prevent someone from sharing a Google Docs link — same as with any downloadable file. However, delivering links only behind authentication (course player sidebar) and in purchase emails keeps it reasonably gated. This is the same model used by every major course platform.

## What Changes

### 1. Update Proposal Kit file list to Google Docs links
Replace the DOCX entries in three places with Google Docs "Make a Copy" URLs:
- **`src/components/UpsellSidebar.tsx`** — sidebar download buttons will open Google Docs copy links directly (no more signed storage URLs for DOCX files; the Kit Overview PDF stays as-is)
- **`supabase/functions/send-purchase-emails/index.ts`** — proposal kit email will link to Google Docs copy URLs instead of signed storage URLs
- **`supabase/functions/stripe-webhook/index.ts`** — if it references the file list (will verify)

### 2. Update the email template
The proposal kit email currently generates signed URLs for DOCX files from storage. It will instead list direct Google Docs "Make a Copy" links — no expiration, no signed URL generation needed for those files.

### 3. Send a notification email to existing purchasers
Create a one-time script (or use the existing `direct_send` mode of `send-purchase-emails`) to email all users who have `has_proposal_kit = true` in the `purchases` table, informing them of the format change and providing the new Google Docs links.

## What I'll Need From You
- The Google Docs "Make a Copy" URLs for each of the 5 templates (Comprehensive, Tiered Pricing, Scope & Vision, Cover Letter, Warranty & Terms). The format looks like: `https://docs.google.com/document/d/DOCUMENT_ID/copy`

Once you provide those links, I'll update all the code and send the notification email.

