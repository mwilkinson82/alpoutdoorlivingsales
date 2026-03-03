

## Plan: Final Homepage Polish — Bio Rewrite + Testimonial Upgrade

Two targeted changes in `src/pages/Index.tsx`:

### 1. Replace Authority Bio (lines 248-259)
Swap current bio with the provided paste-ready version:
- "Marshall Wilkinson is a second-generation construction operator..."
- Short-line structure: "He didn't build his companies by discounting. He built them by controlling the conversation."
- Anchored to outdoor living contractors and high-ticket backyard projects
- Remove the softer follow-up paragraph (lines 257-259)

### 2. Upgrade Testimonials (lines 66-88)
Replace current testimonial data with the headline-result-first format:
- **Jake R.** — Lead with "Closed 8 out of 10 patio proposals in my first month." Then context about going from 30% close rate.
- **Chris D.** — Lead with "Scaled from $800K to $2.1M in one season." Then context about practical system.
- **Mike T.** — Lead with "Stopped discounting and doubled my average project size." Then context about $35K to $78K jump.

Update the testimonial card rendering (lines 530-531) to split the headline quote from the supporting context — bold headline first, then lighter body text beneath it.

### 3. Testimonial Card Layout Update (lines 520-539)
Add a `headline` field to each testimonial object and render it as a bold, non-italic line above the supporting quote for visual hierarchy.

All changes in `src/pages/Index.tsx` only.

