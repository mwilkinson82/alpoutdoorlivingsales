

## Phase 1: Course Player + Student Portal

We're building the core experience first — the course player, student library, and authentication — before the landing page.

### 1. Course Video Player (YouTube-style layout)
- **Main area**: Cloudflare Stream embedded video player, dark background, sleek controls
- **Below the video**: Lesson title, description, and lesson navigation (previous/next)
- **Right sidebar**: Upsell section with cards for:
  - Book a coaching/consulting session (CTA button)
  - Browse other courses (card links)
  - Join community/membership (CTA)
  - Downloadable resources (PDF links, checklists, templates)
- **Free preview**: First lesson plays freely up to the 5:19 mark, then shows a paywall overlay prompting purchase. All other lessons are locked behind purchase
- **Progress tracking**: "Mark as complete" button, auto-saves progress per lesson
- **Mobile responsive**: Video stacks on top, sidebar collapses below on mobile

### 2. Student Library / Dashboard
- Shows purchased courses with cover image, title, and progress bar
- "Continue where you left off" prominent CTA
- Course card clicks into the player
- Clean, dark professional design matching the player

### 3. Authentication (Login / Signup)
- Email/password login via Supabase Auth
- Login and signup pages with dark professional styling
- Protected routes — player and library require authentication
- Free preview lesson is accessible without login

### 4. Backend (Supabase Cloud)
- **Database tables**: courses, lessons, user_purchases, lesson_progress
- **Auth**: Email/password with auto-profile creation
- **RLS policies**: Users can only view purchased courses (except free preview lesson)

### Design Direction
- Dark & professional theme (navy/charcoal backgrounds, white text, accent color CTAs)
- Modern, cinematic feel — think premium course platform
- Fully mobile responsive throughout

### What's NOT in this phase
- Landing/sales page (Phase 2, built around how the player looks)
- Stripe payment integration (Phase 2)
- Comments/discussion (future addition)

