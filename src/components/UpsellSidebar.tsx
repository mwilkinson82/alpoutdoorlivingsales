import { useState } from "react";
import { Calendar, BookOpen, Users, Download, Lock, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdvisoryApplicationModal } from "@/components/AdvisoryApplicationModal";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface CourseResource {
  label: string;
  path: string;
}

const COURSE_RESOURCES: CourseResource[] = [
  { label: "Course Slide Deck (PDF)", path: "ALP_Outdoor_Living_Sales_-_Deck.pdf" },
  { label: "5 Ways Contractors Destroy Authority (PDF)", path: "ALP_5_Ways_Contractors_Destroy_Authority_v2.pdf" },
  { label: "15 Sales Questions (PDF)", path: "ALP_15_Sales_Questions_v2.pdf" },
  { label: "Deal Making Dominance (PDF)", path: "ALP_Deal_Making_Dominance_v3.pdf" },
  { label: "Sales Call Field Sheet (PDF)", path: "ALP_Sales_Call_Field_Sheet_v2.pdf" },
];

interface ProposalKitItem {
  label: string;
  path?: string; // For storage-hosted files (PDF)
  url?: string;  // For Google Docs "Make a Copy" links
}

const PROPOSAL_KIT_FILES: ProposalKitItem[] = [
  { label: "Kit Overview (PDF)", path: "ALP_Proposal_Template_Kit_Overview.pdf" },
  { label: "Comprehensive Proposal (Google Doc)", url: "https://docs.google.com/document/d/1KVxeX6dKVaOvcjMn_Q3M1MyQ8XdQnxZD/copy" },
  { label: "Tiered Pricing Presentation (Google Doc)", url: "https://docs.google.com/document/d/1wgPuRvVxaGS4IvH4pp-x6lC_RcSn2Otf/copy" },
  { label: "Cover Letter & Company Intro (Google Doc)", url: "https://docs.google.com/document/d/1CxuZi7ZBDGIOFFreadwHUJ5ZzQjTqUZW/copy" },
  { label: "Warranty, Process & Terms (Google Doc)", url: "https://docs.google.com/document/d/1WS4_23bhaVp9k7JlM5DOnsN_uBe8DMU7/copy" },
];

interface UpsellSidebarProps {
  hasPurchased: boolean;
  hasProposalKit: boolean;
  onCheckout: () => void;
  checkoutLoading: boolean;
  courseId?: string;
}

export function UpsellSidebar({ hasPurchased, hasProposalKit, onCheckout, checkoutLoading, courseId }: UpsellSidebarProps) {
  const [advisoryOpen, setAdvisoryOpen] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);

  const handleDownload = async (resource: CourseResource, bucket = "course-resources", prefix?: string) => {
    if (!hasPurchased) {
      onCheckout();
      return;
    }

    setDownloading(resource.path);
    try {
      const filePath = prefix ? `${prefix}/${resource.path}` : resource.path;
      const { data, error } = await supabase.storage
        .from(bucket)
        .createSignedUrl(filePath, 60);

      if (error) throw error;
      window.open(data.signedUrl, "_blank");
    } catch {
      toast.error("Failed to download resource. Please try again.");
    } finally {
      setDownloading(null);
    }
  };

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
              ? window.open("https://discord.gg/MyW5XaP8cJ", "_blank")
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
          {COURSE_RESOURCES.map((resource) => (
            <li key={resource.path}>
              <button
                onClick={() => handleDownload(resource, "course-resources", courseId)}
                disabled={downloading === resource.path}
                className="flex w-full items-center gap-2 hover:text-foreground transition-colors text-left"
              >
                {hasPurchased ? (
                  <Download className="h-3 w-3 shrink-0" />
                ) : (
                  <Lock className="h-3 w-3 shrink-0" />
                )}
                <span className="flex-1">{resource.label}</span>
                {downloading === resource.path && (
                  <span className="text-[10px]">...</span>
                )}
              </button>
            </li>
          ))}
        </ul>
        {!hasPurchased && (
          <p className="mt-2 text-[10px] text-muted-foreground/70">
            Purchase the course to access resources
          </p>
        )}
      </div>

      {/* Proposal Template Kit */}
      {hasProposalKit && (
        <div className="rounded-lg border border-primary/30 bg-card p-4 glow-sm">
          <div className="mb-3 flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            <h4 className="font-display text-sm font-semibold text-foreground">Proposal Template Kit</h4>
          </div>
          <p className="mb-3 text-xs text-muted-foreground leading-relaxed">
            38+ pages of premium, conversion-focused proposal templates.
          </p>
          <ul className="space-y-2 text-xs text-muted-foreground">
            {PROPOSAL_KIT_FILES.map((resource) => (
              <li key={resource.label}>
                {resource.url ? (
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center gap-2 hover:text-foreground transition-colors text-left"
                  >
                    <Download className="h-3 w-3 shrink-0" />
                    <span className="flex-1">{resource.label}</span>
                  </a>
                ) : (
                  <button
                    onClick={() => handleDownload(resource as CourseResource, "proposal-kit")}
                    disabled={downloading === resource.path}
                    className="flex w-full items-center gap-2 hover:text-foreground transition-colors text-left"
                  >
                    <Download className="h-3 w-3 shrink-0" />
                    <span className="flex-1">{resource.label}</span>
                    {downloading === resource.path && (
                      <span className="text-[10px]">...</span>
                    )}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <AdvisoryApplicationModal open={advisoryOpen} onOpenChange={setAdvisoryOpen} />
    </div>
  );
}
