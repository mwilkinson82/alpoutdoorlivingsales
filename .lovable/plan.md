

## Section Reorder Plan

Your thinking is spot-on. Right now the page has a long stretch of text-heavy content (Problem → Philosophy → Ladder → Comparison → Included Strip) before the visitor hits any video. Inserting the trailer earlier creates a visual "breather" and re-engages attention. Moving the Featured Course card higher does the same thing before the benefits list.

### Current order:
```text
1. Hero
2. Why Contractors Lose Deals (+ philosophy quote)
3. ALP Decision Ladder
3.5 Comparison Block
3.6 What's Included Strip
4. Course Trailer          ← currently buried
5. Benefits / What You'll Gain
6. Featured Course         ← currently below benefits
7. ALP Sales Toolkit
8. Certification
9. About Instructor
10. Testimonials
11. Final CTA
```

### Proposed order:
```text
1. Hero
2. Why Contractors Lose Deals (+ philosophy quote)
3. ** Course Trailer **     ← moved up, breaks the text
4. ALP Decision Ladder
5. Comparison Block
6. What's Included Strip
7. ** Featured Course **    ← moved above benefits
8. Benefits / What You'll Gain
9. ALP Sales Toolkit
10. Certification
11. About Instructor
12. Testimonials
13. Final CTA
```

### What this achieves:
- **Text → Video → Text → Video** rhythm keeps visitors engaged
- The trailer sits right after the bold philosophy statement — "Here's what that looks like in practice"
- Featured Course appears before the benefits list, so visitors see the product before the value props reinforce it

### Implementation:
Single file change in `src/pages/Index.tsx` — cut and paste two section blocks to their new positions. No logic changes, no new components. Section comment numbers will be updated for clarity.

