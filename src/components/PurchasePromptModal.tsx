import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCheckout } from "@/hooks/useCheckout";
import { Check, Play } from "lucide-react";
import { Link } from "react-router-dom";

interface PurchasePromptModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DEMO_COURSE_ID = "a1b2c3d4-e5f6-7890-abcd-ef1234567890";

export function PurchasePromptModal({ open, onOpenChange }: PurchasePromptModalProps) {
  const { startCheckout, loading } = useCheckout();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md border-primary/20 bg-card">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-bold text-foreground">
            Get the Full ALP Sales Toolkit
          </DialogTitle>
          <DialogDescription className="text-muted-foreground leading-relaxed">
            Unlock every framework, script, and field tool included with Deal Making Dominance.
          </DialogDescription>
        </DialogHeader>

        <ul className="space-y-2.5 my-4">
          {[
            "Deal Making Dominance — full sales scripts",
            "15 High-Ticket Sales Questions",
            "5 Ways Contractors Destroy Authority",
            "Sales Call Field Sheet",
            "Course Slide Deck",
          ].map((item) => (
            <li key={item} className="flex items-center gap-3 text-sm text-foreground">
              <Check className="h-4 w-4 text-primary shrink-0" />
              {item}
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-3">
          <Button
            size="lg"
            className="w-full font-bold glow-md"
            onClick={() => startCheckout()}
            disabled={loading}
          >
            {loading ? "Loading…" : "Purchase Course — $497"}
          </Button>
          <Link to={`/course/${DEMO_COURSE_ID}`} className="w-full">
            <Button variant="ghost" size="sm" className="w-full gap-2 text-muted-foreground">
              <Play className="h-3.5 w-3.5" />
              Watch free preview first
            </Button>
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}
