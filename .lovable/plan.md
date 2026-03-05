

## Flipbook-Style Resource Previews for the ALP Sales Toolkit

### Concept

Replace the current text-only toolkit cards with an interactive "page flip" preview experience. Each resource gets a visual card showing actual page thumbnails from the PDFs, with a mini carousel/flipbook interaction so visitors can peek at 2-3 pages before purchasing.

### Implementation

**1. Generate PDF page preview images (4 resources × 2 pages each = 8 images)**

Use the uploaded PDFs to create screenshot/thumbnail images of pages 1-2 of each resource. Save as optimized PNGs in `src/assets/resources/`:
- `deal-making-p1.png`, `deal-making-p2.png`
- `15-questions-p1.png`, `15-questions-p2.png`
- `5-ways-p1.png`, `5-ways-p2.png`
- `field-sheet-p1.png`, `field-sheet-p2.png`

**2. Create a `ResourceFlipbook` component**

A compact card component that:
- Shows a page image with subtle page-curl/shadow styling
- Has left/right arrow buttons to flip between page 1 and page 2
- Includes a smooth crossfade or slide transition between pages (using framer-motion)
- Shows a "Page 1 of 2" indicator
- Has a frosted overlay on the second page with a lock icon and "Purchase to unlock full resource" for non-purchasers
- Uses the existing dark/gold brand aesthetic

**3. Update the ALP Sales Toolkit section**

- Add the Sales Call Field Sheet as a 4th resource (currently missing from the landing page toolkit)
- Change the grid from 3-column to 2×2 on desktop
- Each card: flipbook preview on top → tag pill → title → short description below
- Remove the long bullet lists to keep it visually clean (the preview images show the content)

**4. Technical approach**

- Use `framer-motion`'s `AnimatePresence` for page transitions
- Simple `useState` to track current page per card
- Responsive: stack to single column on mobile, images scale down naturally
- No external libraries needed — just images + existing framer-motion + Tailwind

### Result

Visitors see actual formatted pages from the resources with a tactile flip interaction, making the toolkit feel like a real, premium product bundle rather than a text description.

