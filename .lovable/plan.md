

# Drip Campaign System — 10 Emails over 10 Days

## Overview

Build a backend-driven drip campaign that sends 10 emails (one per day) to each lead after they opt in. Emails are sent via Resend using a cron-triggered edge function. You'll provide the copy for each email — I'll build the infrastructure and a monitoring dashboard.

## Architecture

```text
Lead opts in
  └─► leads table (existing) ← drip starts from opted_in_at
  └─► send-lead-email (existing, Day 0 = PDF delivery)

pg_cron (every 15 min)
  └─► process-drip edge function
        ├─ Query drip_emails table for scheduled sends
        ├─ Find leads who are due for each step
        ├─ Check drip_sends table to avoid duplicates
        ├─ Send via Resend API
        └─ Log result to drip_sends table

Admin dashboard (/admin/drips)
  └─► list-drip-status edge function
        ├─ Shows each lead + which emails they've received
        ├─ Delivery status per email
        └─ Summary stats (sent, pending, failed)
```

## Database Changes (2 new tables)

**`drip_emails`** — stores the 10 email templates and timing
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| step | integer | 1–10 |
| delay_days | integer | days after opt-in (1–10) |
| subject | text | email subject line |
| body_html | text | full HTML body |
| is_active | boolean | toggle individual emails on/off |
| created_at | timestamptz | |

**`drip_sends`** — log of every email sent
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| lead_id | uuid | FK → leads |
| drip_email_id | uuid | FK → drip_emails |
| step | integer | denormalized for easy querying |
| sent_at | timestamptz | |
| resend_id | text | Resend message ID |
| status | text | 'sent', 'failed', 'skipped' |
| error_message | text | nullable, for failures |

RLS: Both tables have no public access. All reads/writes go through edge functions using the service role key.

## Edge Functions

### 1. `process-drip` (new)
- Triggered by pg_cron every 15 minutes
- For each active drip_email step: find leads where `opted_in_at + delay_days <= now()` AND no matching row in drip_sends
- Send via Resend, log result to drip_sends
- Cap at 50 sends per invocation to stay within rate limits

### 2. `list-drip-status` (new)
- Auth-gated to Marshall's email (same pattern as list-leads)
- Returns all leads with their drip progress (which steps sent, status, timestamps)
- Also returns aggregate stats

## Admin Dashboard — `/admin/drips`

A new page with two views via tabs:

**Overview Tab**
- Summary cards: Total leads in drip, Emails sent today, Completion rate, Failed count
- Table showing each lead: Name, Email, Current step (e.g. "5/10"), Last sent date, Status

**Email Steps Tab**
- List of all 10 drip emails with: Step #, Subject, Delay days, Active toggle, Sent count, Fail count
- This is read-only for now (you'll provide copy, I'll seed it via migration)

Navigation: Add a "Drips" link from the existing Lead Dashboard for easy switching.

## Cron Job Setup

Use pg_cron + pg_net to call `process-drip` every 15 minutes. This ensures emails go out within ~15 min of their scheduled time without needing an external scheduler.

## Content Workflow

Once the infrastructure is built, you'll provide me with the 10 email subjects and HTML bodies. I'll insert them into the `drip_emails` table. Each email can be toggled active/inactive independently, so you can launch them one at a time.

## Implementation Steps

1. Create `drip_emails` and `drip_sends` tables with RLS
2. Create `process-drip` edge function (cron-triggered sender)
3. Create `list-drip-status` edge function (admin data)
4. Set up pg_cron job to invoke `process-drip` every 15 min
5. Build `/admin/drips` dashboard page with overview + email steps tabs
6. Add route and navigation from lead dashboard

