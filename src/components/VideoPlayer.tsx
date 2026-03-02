import { useState, useEffect, useRef } from "react";
import { Lock, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface VideoPlayerProps {
  videoId?: string | null;
  isFreePreview: boolean;
  freePreviewEndSeconds?: number | null;
  hasPurchased: boolean;
  isLocked: boolean;
  isLoggedIn: boolean;
  onTimeUpdate?: (seconds: number) => void;
}

export function VideoPlayer({
  videoId,
  isFreePreview,
  freePreviewEndSeconds,
  hasPurchased,
  isLocked,
  isLoggedIn,
  onTimeUpdate,
}: VideoPlayerProps) {
  const [showPaywall, setShowPaywall] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Pause the Cloudflare Stream iframe
  const pauseVideo = () => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        '{"type":"pause"}',
        "*"
      );
    }
  };

  // Listen for Cloudflare Stream timeupdate events to enforce the paywall
  useEffect(() => {
    if (!isFreePreview || hasPurchased || !freePreviewEndSeconds) return;

    const handleMessage = (event: MessageEvent) => {
      try {
        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        // Cloudflare Stream sends { type: "timeupdate", seconds: number }
        if (data?.type === "timeupdate" && typeof data.seconds === "number") {
          onTimeUpdate?.(data.seconds);
          if (data.seconds >= freePreviewEndSeconds) {
            setShowPaywall(true);
            pauseVideo();
          }
        }
      } catch {
        // ignore non-JSON messages
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [isFreePreview, hasPurchased, freePreviewEndSeconds, onTimeUpdate]);

  // Show locked state
  if (isLocked && !hasPurchased) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background/90 backdrop-blur-sm">
          <Lock className="h-12 w-12 text-muted-foreground" />
          <p className="text-lg font-medium text-foreground">This lesson is locked</p>
          <p className="max-w-xs text-center text-sm text-muted-foreground">
            Purchase the course to unlock all lessons
          </p>
          <Link to={isLoggedIn ? "/checkout" : "/signup"}>
            <Button className="mt-2 glow-sm font-semibold">
              Unlock Full Course
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
      {/* Placeholder for Cloudflare Stream — show a styled placeholder for now */}
      {videoId ? (
        <iframe
          ref={iframeRef}
          src={`https://iframe.videodelivery.net/${videoId}?preload=auto`}
          className="h-full w-full"
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-secondary to-background">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 glow-md">
              <Play className="h-8 w-8 text-primary" />
            </div>
            <p className="text-sm text-muted-foreground">Video will appear here</p>
            <p className="mt-1 text-xs text-muted-foreground/60">
              Add your Cloudflare Stream video ID to start streaming
            </p>
          </div>
        </div>
      )}

      {/* Paywall overlay for free preview */}
      {showPaywall && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background/95 backdrop-blur-md animate-fade-in">
          <div className="text-center">
            <h3 className="font-display text-2xl font-bold text-foreground">
              Enjoying the preview?
            </h3>
            <p className="mt-2 max-w-sm text-muted-foreground">
              Get full access to all lessons, resources, and lifetime updates.
            </p>
          </div>
          <Link to={isLoggedIn ? "/checkout" : "/signup"}>
            <Button size="lg" className="mt-2 glow-md font-semibold text-base px-8">
              Get Full Access
            </Button>
          </Link>
          <button
            onClick={() => setShowPaywall(false)}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Rewatch preview
          </button>
        </div>
      )}
    </div>
  );
}
