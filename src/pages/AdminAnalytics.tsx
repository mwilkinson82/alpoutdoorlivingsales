import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, RefreshCw, BarChart3, Eye, MousePointerClick, Play, Download, ShoppingCart, Loader2 } from "lucide-react";

interface AnalyticsEvent {
  event_name: string;
  event_data: Record<string, unknown>;
  page_path: string;
  session_id: string;
  created_at: string;
}

interface AnalyticsResponse {
  hours: number;
  since: string;
  total_events: number;
  unique_sessions: number;
  summary: Record<string, number>;
  events: AnalyticsEvent[];
}

const EVENT_LABELS: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  page_view: { label: "Page Views", icon: <Eye className="h-4 w-4" />, color: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
  click_free_preview: { label: "Free Preview Clicks", icon: <Play className="h-4 w-4" />, color: "bg-green-500/10 text-green-400 border-green-500/20" },
  play_trailer_video: { label: "Trailer Plays", icon: <Play className="h-4 w-4" />, color: "bg-purple-500/10 text-purple-400 border-purple-500/20" },
  click_download_15q: { label: "PDF Downloads", icon: <Download className="h-4 w-4" />, color: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
  click_enroll: { label: "Enroll Clicks", icon: <ShoppingCart className="h-4 w-4" />, color: "bg-red-500/10 text-red-400 border-red-500/20" },
};

export default function AdminAnalytics() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hours, setHours] = useState(24);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: result, error: fnError } = await supabase.functions.invoke("list-analytics", {
        body: null,
        headers: {},
      });

      // Use query params via URL construction
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) { setError("Not authenticated"); setLoading(false); return; }

      const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
      const res = await fetch(
        `https://${projectId}.supabase.co/functions/v1/list-analytics?hours=${hours}`,
        { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } }
      );
      if (!res.ok) throw new Error(await res.text());
      setData(await res.json());
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user) fetchAnalytics();
  }, [authLoading, user, hours]);

  // Page view breakdown by page
  const pageViewBreakdown = data?.events
    ?.filter((e) => e.event_name === "page_view")
    .reduce<Record<string, number>>((acc, e) => {
      const page = (e.event_data as any)?.page || "unknown";
      acc[page] = (acc[page] || 0) + 1;
      return acc;
    }, {}) || {};

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="border-b border-border bg-card/50">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              <h1 className="font-display text-lg font-bold">Event Analytics</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/admin/leads">
              <Button variant="ghost" size="sm" className="text-xs">Leads</Button>
            </Link>
            <Link to="/admin/drips">
              <Button variant="ghost" size="sm" className="text-xs">Drips</Button>
            </Link>
            <select
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="rounded border border-border bg-card px-2 py-1 text-xs text-foreground"
            >
              <option value={1}>Last 1 hour</option>
              <option value={6}>Last 6 hours</option>
              <option value={24}>Last 24 hours</option>
              <option value={48}>Last 48 hours</option>
              <option value={168}>Last 7 days</option>
            </select>
            <Button variant="outline" size="icon" onClick={fetchAnalytics} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-6">
        {loading && !data ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : error ? (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        ) : data ? (
          <>
            {/* Top-level stats */}
            <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
              <div className="rounded-lg border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground">Total Events</p>
                <p className="mt-1 text-2xl font-bold">{data.total_events}</p>
              </div>
              <div className="rounded-lg border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground">Unique Sessions</p>
                <p className="mt-1 text-2xl font-bold">{data.unique_sessions}</p>
              </div>
              <div className="rounded-lg border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground">Preview Clicks</p>
                <p className="mt-1 text-2xl font-bold">{data.summary["click_free_preview"] || 0}</p>
              </div>
              <div className="rounded-lg border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground">Trailer Plays</p>
                <p className="mt-1 text-2xl font-bold">{data.summary["play_trailer_video"] || 0}</p>
              </div>
            </div>

            {/* Event breakdown */}
            <div className="mb-6">
              <h2 className="mb-3 font-display text-sm font-semibold">Event Breakdown</h2>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {Object.entries(data.summary).map(([name, count]) => {
                  const meta = EVENT_LABELS[name] || { label: name, icon: <MousePointerClick className="h-4 w-4" />, color: "bg-muted text-muted-foreground border-border" };
                  return (
                    <div key={name} className={`flex items-center gap-3 rounded-lg border p-3 ${meta.color}`}>
                      {meta.icon}
                      <div className="flex-1">
                        <p className="text-sm font-medium">{meta.label}</p>
                        <p className="text-xs opacity-70">{name}</p>
                      </div>
                      <span className="text-xl font-bold">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Page view breakdown */}
            {Object.keys(pageViewBreakdown).length > 0 && (
              <div className="mb-6">
                <h2 className="mb-3 font-display text-sm font-semibold">Page Views by Page</h2>
                <div className="space-y-2">
                  {Object.entries(pageViewBreakdown)
                    .sort(([, a], [, b]) => b - a)
                    .map(([page, count]) => (
                      <div key={page} className="flex items-center justify-between rounded border border-border bg-card px-3 py-2 text-sm">
                        <span className="text-muted-foreground">{page}</span>
                        <Badge variant="secondary">{count}</Badge>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Recent events table */}
            <div>
              <h2 className="mb-3 font-display text-sm font-semibold">Recent Events</h2>
              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full text-xs">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium text-muted-foreground">Time</th>
                      <th className="px-3 py-2 text-left font-medium text-muted-foreground">Event</th>
                      <th className="px-3 py-2 text-left font-medium text-muted-foreground">Page</th>
                      <th className="px-3 py-2 text-left font-medium text-muted-foreground">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.events.slice(0, 50).map((e, i) => (
                      <tr key={i} className="hover:bg-muted/20">
                        <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                          {new Date(e.created_at).toLocaleString()}
                        </td>
                        <td className="px-3 py-2">
                          <Badge variant="outline" className="text-[10px]">
                            {e.event_name}
                          </Badge>
                        </td>
                        <td className="px-3 py-2 text-muted-foreground">{e.page_path}</td>
                        <td className="px-3 py-2 text-muted-foreground max-w-[200px] truncate">
                          {JSON.stringify(e.event_data)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
