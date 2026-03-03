

## Plan: Add Advisory Application Modal to Course Platform

### What We're Building
Recreate the advisory application modal from the ALP Site directly in this course platform. When a user clicks "Book a Session" in the sidebar, a modal opens with the same application form.

### Database
- Create an `advisory_applications` table with columns: `id`, `full_name`, `company_name`, `annual_revenue`, `biggest_challenge`, `already_tried`, `service_applying_for`, `email`, `phone`, `created_at`
- RLS policy: allow inserts from anyone (anon + authenticated) since this is a lead-gen form; select restricted to service role only

### Components
1. **Create `src/components/AdvisoryApplicationModal.tsx`** -- port the modal from the ALP Site with the same fields, Zod validation, and success state. Adapt styling to use this project's existing button variants (no `variant="premium"`). Submit saves to the new `advisory_applications` table in this project's database.

2. **Update `src/components/UpsellSidebar.tsx`** -- wire the "Book a Session" button to open the modal via local state.

### Email Notification
- Create an edge function `send-advisory-notification` that emails you when a new application comes in (same pattern as ALP Site's `send-form-notification`). This requires a Resend API key or similar -- we'll discuss that after the core form is working, or we can skip the email notification initially and just store submissions in the database for you to check.

### Technical Details
- Form fields: Full Name, Company Name, Annual Revenue (select), Biggest Challenge (textarea), What Have You Already Tried (textarea), Service Option (select: Strategy Session / Private Advisory), Email, Phone
- Validation: Zod schema matching the ALP Site (min lengths, email format, etc.)
- On success: show confirmation screen with CheckCircle icon, "Application Received" message
- Uses existing project dependencies: react-hook-form, zod, @hookform/resolvers, radix dialog/select components

