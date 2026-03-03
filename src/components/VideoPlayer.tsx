import { useState, useRef, useCallback } from "react";
import { Stream } from "@cloudflare/stream-react";
import { Lock, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

interface VideoPlayerProps {
  videoId?: string | null;
  isFreePreview: boolean;
  freePreviewEndSeconds?: number | null;
  hasPurchased: boolean;
  isLocked: boolean;
  onCheckout: () => void;
  checkoutLoading?: boolean;
  onTimeUpdate?: (seconds: number) => void;
}

export function VideoPlayer({
  videoId,
  isFreePreview,
  freePreviewEndSeconds,
  hasPurchased,
  isLocked,
  onCheckout,
  checkoutLoading,
  onTimeUpdate,
}: VideoPlayerProps) {
  const [showPaywall, setShowPaywall] = useState(false);
  const streamRef = useRef<any>(null);

  const handleTimeUpdate = useCallback(() => {
    const player = streamRef.current;
    if (!player) return;

    const currentTime = player.currentTime;
    console.log("[VideoPlayer] timeupdate:", currentTime);
    onTimeUpdate?.(currentTime);

    if (
      isFreePreview &&
      !hasPurchased &&
      freePreviewEndSeconds &&
      currentTime >= freePreviewEndSeconds
    ) {
      console.log("[VideoPlayer] Paywall triggered at", currentTime);
      setShowPaywall(true);
      player.pause();
    }
  }, [isFreePreview, hasPurchased, freePreviewEndSeconds, onTimeUpdate]);

  // Show locked state
  if (isLocked && !hasPurchased) {
    return (
      <div className="relative aspect-video w-full max-h-[50vh] overflow-hidden rounded-lg bg-muted">
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background/90 backdrop-blur-sm">
          <Lock className="h-12 w-12 text-muted-foreground" />
          <p className="text-lg font-medium text-foreground">This lesson is locked</p>
          <p className="max-w-xs text-center text-sm text-muted-foreground">
            Purchase the course to unlock all lessons
          </p>
          <Button
            className="mt-2 glow-sm font-semibold"
            onClick={onCheckout}
            disabled={checkoutLoading}
          >
            {checkoutLoading ? "Loading..." : "Unlock Full Course"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto overflow-hidden rounded-lg bg-muted" style={{ width: 'min(100%, calc(55vh * 16 / 9))', aspectRatio: '16/9' }}>
      <div className="relative w-full h-full">
      {videoId ? (
        <div className="absolute inset-0 w-full h-full">
          <Stream
            src={videoId}
            controls
            preload="auto"
            streamRef={streamRef}
            onTimeUpdate={handleTimeUpdate}
            height="100%"
            width="100%"
          />
        </div>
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
          <Button
            size="lg"
            className="mt-2 glow-md font-semibold text-base px-8"
            onClick={onCheckout}
            disabled={checkoutLoading}
          >
            {checkoutLoading ? "Loading..." : "Get Full Access"}
          </Button>
          <button
            onClick={() => setShowPaywall(false)}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Rewatch preview
          </button>
        </div>
      )}
      </div>
    </div>
  );
}
