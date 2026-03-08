import { useCallback, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

// Simple session ID that persists for the browser tab
let sessionId: string | null = null;
function getSessionId() {
  if (!sessionId) {
    sessionId = crypto.randomUUID();
  }
  return sessionId;
}

export function useTrackEvent() {
  const track = useCallback(
    async (eventName: string, eventData: Record<string, unknown> = {}) => {
      try {
        await supabase.from("analytics_events").insert([{
          event_name: eventName,
          event_data: eventData as any,
          page_path: window.location.pathname,
          referrer: document.referrer || null,
          session_id: getSessionId(),
        }]);
      } catch (err) {
        console.error("[track]", err);
      }
    },
    []
  );

  return track;
}

/** Fire a page-view event once on mount */
export function useTrackPageView(pageName: string, data: Record<string, unknown> = {}) {
  const tracked = useRef(false);
  const track = useTrackEvent();

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    track("page_view", { page: pageName, ...data });
  }, [track, pageName]); // eslint-disable-line react-hooks/exhaustive-deps
}
