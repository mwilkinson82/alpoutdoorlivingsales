import { useState } from "react";
import { Calendar, BookOpen, Users, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdvisoryApplicationModal } from "@/components/AdvisoryApplicationModal";

interface UpsellSidebarProps {
  hasPurchased: boolean;
  onCheckout: () => void;
  checkoutLoading: boolean;
}

export function UpsellSidebar({ hasPurchased, onCheckout, checkoutLoading }: UpsellSidebarProps) {
  const [advisoryOpen, setAdvisoryOpen] = useState(false);

  return (
    <div className="space-y-4">
      {/* Coaching */}
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="mb-3 flex items-center gap-2">
          <Calendar className="h-4 w-4 text-primary" />
          <h4 className="font-display text-sm font-semibold text-foreground">Book a 1-on-1 with Marshall</h4>
        </div>
        <p className="mb-3 text-xs text-muted-foreground leading-relaxed">
          Book a private coaching or consulting session with Marshall for personalized guidance.
        </p>
        <Button size="sm" className="w-full font-semibold text-xs" onClick={() => setAdvisoryOpen(true)}>
          Book a Session
        </Button>
      </div>

      {/* Other Courses */}
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="mb-3 flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-primary" />
          <h4 className="font-display text-sm font-semibold text-foreground">More Courses</h4>
        </div>
        <p className="mb-3 text-xs text-muted-foreground leading-relaxed">
          New courses are in the works. Stay tuned!
        </p>
        <Button variant="secondary" size="sm" className="w-full text-xs" disabled>
          Coming Soon
        </Button>
      </div>

      {/* Community */}
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="mb-3 flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          <h4 className="font-display text-sm font-semibold text-foreground">Join Community</h4>
        </div>
        <p className="mb-3 text-xs text-muted-foreground leading-relaxed">
          Connect with fellow students, share progress, and get support.
        </p>
        <Button
          variant="secondary"
          size="sm"
          className="w-full text-xs"
          disabled={!hasPurchased && checkoutLoading}
          onClick={() =>
            hasPurchased
              ? window.open("https://discord.gg/y9tkaBmq", "_blank")
              : onCheckout()
          }
        >
          {!hasPurchased && checkoutLoading ? "Loading..." : "Join Now"}
        </Button>
      </div>

      {/* Resources */}
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="mb-3 flex items-center gap-2">
          <Download className="h-4 w-4 text-primary" />
          <h4 className="font-display text-sm font-semibold text-foreground">Resources</h4>
        </div>
        <ul className="space-y-2 text-xs text-muted-foreground">
          <li className="flex items-center gap-2 hover:text-foreground cursor-pointer transition-colors">
            <Download className="h-3 w-3" />
            Course Cheatsheet (PDF)
          </li>
          <li className="flex items-center gap-2 hover:text-foreground cursor-pointer transition-colors">
            <Download className="h-3 w-3" />
            Project Templates
          </li>
          <li className="flex items-center gap-2 hover:text-foreground cursor-pointer transition-colors">
            <Download className="h-3 w-3" />
            Quick Reference Guide
          </li>
        </ul>
      </div>

      <AdvisoryApplicationModal open={advisoryOpen} onOpenChange={setAdvisoryOpen} />
    </div>
  );
}
