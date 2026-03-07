import { useState } from "react";
import { createPortal } from "react-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useCheckout } from "@/hooks/useCheckout";
import {
  Check,
  FileText,
  DollarSign,
  Play,
  Sparkles,
  Eye,
  X,
  Video,
  Calendar,
} from "lucide-react";
import { Link } from "react-router-dom";
import proposalKitPreview from "@/assets/proposal-kit-preview.jpg";
import proposalKitOverview from "@/assets/resources/proposal-kit-overview.jpg";

const DEMO_COURSE_ID = "a1b2c3d4-e5f6-7890-abcd-ef1234567890";

const KIT_TEMPLATES = [
  "Kit Overview & Instructions",
  "Comprehensive Proposal Template",
  "Tiered Pricing Template",
  "Scope & Vision Template",
  "Cover Letter Template",
  "Warranty & Terms Template",
];

interface OrderBumpModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  email?: string;
  showPreviewLink?: boolean;
}

export function OrderBumpModal({
  open,
  onOpenChange,
  email,
  showPreviewLink = true,
}: OrderBumpModalProps) {
  const [includeKit, setIncludeKit] = useState(false);
  const [includeQa, setIncludeQa] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const { startCheckout, loading } = useCheckout();

  const total = 297 + (includeKit ? 47 : 0) + (includeQa ? 197 : 0);

  const handleCheckout = () => {
    startCheckout(email, includeKit, includeQa);
  };

  return (
    <>
      <Dialog open={open && !lightboxOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg border-primary/20 bg-card p-0 overflow-y-auto max-h-[90vh]">
          {/* Mobile close button */}
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="absolute top-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-muted/80 text-muted-foreground hover:text-foreground active:bg-muted transition-colors"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="p-6 pb-0">
            <DialogHeader>
              <DialogTitle className="font-display text-xl font-bold text-foreground pr-8">
                Your Order Summary
              </DialogTitle>
            </DialogHeader>

            {/* Course line item */}
            <div className="mt-4 flex items-center justify-between rounded-lg border border-border bg-secondary/30 px-4 py-3">
              <div className="flex items-center gap-3">
                <Check className="h-4 w-4 text-primary shrink-0" />
                <span className="text-sm font-medium text-foreground">
                  Deal Making Dominance Course
                </span>
              </div>
              <span className="text-sm font-semibold text-foreground">$297</span>
            </div>
          </div>

          {/* Order bump section */}
          <div className="mx-6 mt-4 rounded-lg border-2 border-dashed border-primary/40 bg-primary/5 p-4 transition-colors data-[checked=true]:border-primary/70 data-[checked=true]:bg-primary/10" data-checked={includeKit}>
            <label className="flex items-start gap-3 cursor-pointer" htmlFor="kit-checkbox">
              <Checkbox
                id="kit-checkbox"
                checked={includeKit}
                onCheckedChange={(checked) => setIncludeKit(checked === true)}
                className="mt-0.5"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary shrink-0" />
                  <span className="text-sm font-bold text-foreground">
                    ADD: ALP Proposal Template Kit
                  </span>
                  <span className="ml-auto text-sm font-bold text-primary">+$47</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  38+ pages of conversion-focused proposal templates built for outdoor living contractors.
                </p>
              </div>
            </label>

            {/* Kit showcase */}
            <div className="mt-4 flex gap-4">
              {/* Preview image — clickable */}
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="w-24 shrink-0 overflow-hidden rounded-md border border-border shadow-md hover:border-primary/50 transition-colors group relative"
              >
                <img
                  src={proposalKitPreview}
                  alt="Proposal Template Kit preview"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 flex items-center justify-center transition-colors">
                  <Eye className="h-4 w-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </button>

              {/* Template list */}
              <div className="flex-1">
                <div className="space-y-1.5">
                  {KIT_TEMPLATES.map((template) => (
                    <div key={template} className="flex items-center gap-2">
                      <FileText className="h-3 w-3 text-primary/70 shrink-0" />
                      <span className="text-xs text-muted-foreground">{template}</span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                >
                  <Eye className="h-3 w-3" />
                  Preview Kit
                </button>
              </div>
            </div>
          </div>

          {/* Live Q&A order bump */}
          <div className="mx-6 mt-3 rounded-lg border-2 border-dashed border-primary/40 bg-primary/5 p-4 transition-colors data-[checked=true]:border-primary/70 data-[checked=true]:bg-primary/10" data-checked={includeQa}>
            <label className="flex items-start gap-3 cursor-pointer" htmlFor="qa-checkbox">
              <Checkbox
                id="qa-checkbox"
                checked={includeQa}
                onCheckedChange={(checked) => setIncludeQa(checked === true)}
                className="mt-0.5"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Video className="h-4 w-4 text-primary shrink-0" />
                  <span className="text-sm font-bold text-foreground">
                    ADD: Live Q&A Group Call
                  </span>
                  <span className="ml-auto text-sm font-bold text-primary">+$197</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  Join Marshall Wilkinson live to workshop your sales process, get real-time feedback, and see the ALP framework applied to your specific projects.
                </p>
                <div className="mt-3 space-y-1.5">
                  {[
                    { icon: Calendar, text: "Live session — April 2025" },
                    { icon: Video, text: "90-minute group call via Zoom" },
                    { icon: Check, text: "Bring your deals for live coaching" },
                    { icon: Check, text: "Recording included if you can't attend" },
                  ].map((item) => (
                    <div key={item.text} className="flex items-center gap-2">
                      <item.icon className="h-3 w-3 text-primary/70 shrink-0" />
                      <span className="text-xs text-muted-foreground">{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </label>
          </div>

          <div className="p-6 pt-4">
            <div className="flex items-center justify-between border-t border-border pt-4 mb-4">
              <span className="text-sm font-medium text-muted-foreground">Total</span>
              <span className="font-display text-xl font-bold text-foreground">${total}</span>
            </div>

            <Button
              size="lg"
              className="w-full font-bold glow-md gap-2"
              onClick={handleCheckout}
              disabled={loading}
            >
              <DollarSign className="h-4 w-4" />
              {loading ? "Loading…" : `Proceed to Checkout — $${total}`}
            </Button>

            {showPreviewLink && (
              <Link to={`/course/${DEMO_COURSE_ID}`} className="block mt-3">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full gap-2 text-muted-foreground"
                  onClick={() => onOpenChange(false)}
                >
                  <Play className="h-3.5 w-3.5" />
                  Watch free preview first
                </Button>
              </Link>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Lightbox overlay — portaled to document.body to escape Dialog z-index */}
      {lightboxOpen && createPortal(
        <div
          className="fixed inset-0 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
          style={{ zIndex: 99999 }}
          onClick={() => setLightboxOpen(false)}
          onTouchEnd={(e) => {
            if (e.target === e.currentTarget) {
              setLightboxOpen(false);
            }
          }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setLightboxOpen(false);
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setLightboxOpen(false);
            }}
            className="absolute top-4 right-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/25 text-white active:bg-white/50 transition-colors"
            style={{ zIndex: 100000 }}
            aria-label="Close preview"
          >
            <X className="h-7 w-7" />
          </button>
          <img
            src={proposalKitOverview}
            alt="ALP Proposal Template Kit Overview"
            className="max-h-[85vh] max-w-full rounded-lg shadow-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>,
        document.body
      )}
    </>
  );
}
