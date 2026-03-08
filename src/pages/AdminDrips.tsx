import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
  Mail,
  Users,
  Send,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";

interface DripStats {
  total_leads: number;
  sent_today: number;
  total_sent: number;
  total_failed: number;
  completed_leads: number;
  completion_rate: number;
}

interface StepStat {
  id: string;
  step: number;
  delay_days: number;
  subject: string;
  is_active: boolean;
  sent_count: number;
  failed_count: number;
}

interface LeadProgress {
  id: string;
  name: string;
  email: string;
  opted_in_at: string;
  steps_completed: number;
  total_steps: number;
  last_sent_at: string | null;
  last_step: number;
  has_failed: boolean;
}

export default function AdminDrips() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DripStats | null>(null);
  const [stepStats, setStepStats] = useState<StepStat[]>([]);
  const [leadProgress, setLeadProgress] = useState<LeadProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fnError } = await supabase.functions.invoke("list-drip-status");
      if (fnError) throw fnError;
      setStats(data.stats);
      setStepStats(data.step_stats || []);
      setLeadProgress(data.lead_progress || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to load drip data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user) fetchData();
  }, [authLoading, user]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background">
        <p className="text-muted-foreground">You must be logged in to view this page.</p>
        <Button onClick={() => navigate("/login")}>Log In</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/admin/leads")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="font-display text-2xl font-bold text-foreground">Drip Campaigns</h1>
              <p className="text-sm text-muted-foreground">Monitor your automated email sequences</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            {stats && (
              <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
                <StatCard icon={Users} label="Total Leads" value={stats.total_leads} />
                <StatCard icon={Send} label="Sent Today" value={stats.sent_today} />
                <StatCard icon={TrendingUp} label="Completion Rate" value={`${stats.completion_rate}%`} />
                <StatCard icon={AlertTriangle} label="Failed" value={stats.total_failed} variant={stats.total_failed > 0 ? "destructive" : "default"} />
              </div>
            )}

            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="mb-4">
                <TabsTrigger value="overview">Lead Progress</TabsTrigger>
                <TabsTrigger value="steps">Email Steps</TabsTrigger>
              </TabsList>

              {/* Overview Tab */}
              <TabsContent value="overview">
                {leadProgress.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                    <Mail className="mb-3 h-12 w-12 opacity-40" />
                    <p>No leads in drip campaign yet.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-border/50">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border/50 bg-muted/30">
                          <th className="px-4 py-3 text-left font-medium text-muted-foreground">Name</th>
                          <th className="px-4 py-3 text-left font-medium text-muted-foreground">Email</th>
                          <th className="px-4 py-3 text-left font-medium text-muted-foreground">Progress</th>
                          <th className="px-4 py-3 text-left font-medium text-muted-foreground">Last Sent</th>
                          <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {leadProgress.map((lead) => (
                          <tr key={lead.id} className="border-b border-border/30 transition-colors hover:bg-muted/20">
                            <td className="px-4 py-3 font-medium text-foreground">{lead.name}</td>
                            <td className="px-4 py-3 text-foreground/80">{lead.email}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <Progress
                                  value={lead.total_steps > 0 ? (lead.steps_completed / lead.total_steps) * 100 : 0}
                                  className="h-2 w-20"
                                />
                                <span className="text-xs text-muted-foreground">
                                  {lead.steps_completed}/{lead.total_steps}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-xs text-muted-foreground">
                              {lead.last_sent_at
                                ? new Date(lead.last_sent_at).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    hour: "numeric",
                                    minute: "2-digit",
                                  })
                                : "—"}
                            </td>
                            <td className="px-4 py-3">
                              {lead.has_failed ? (
                                <Badge variant="destructive" className="text-xs">Failed</Badge>
                              ) : lead.steps_completed === lead.total_steps && lead.total_steps > 0 ? (
                                <Badge className="bg-emerald-500/10 text-emerald-500 text-xs">Complete</Badge>
                              ) : (
                                <Badge variant="secondary" className="text-xs">In Progress</Badge>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </TabsContent>

              {/* Email Steps Tab */}
              <TabsContent value="steps">
                {stepStats.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                    <Mail className="mb-3 h-12 w-12 opacity-40" />
                    <p>No drip emails configured yet.</p>
                    <p className="mt-1 text-xs">Provide your email copy to get started.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {stepStats.map((step) => (
                      <div
                        key={step.id}
                        className="flex items-center justify-between rounded-xl border border-border/50 bg-card px-5 py-4 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                            {step.step}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{step.subject || "(No subject set)"}</p>
                            <p className="text-xs text-muted-foreground">
                              Day {step.delay_days} after opt-in
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right text-xs text-muted-foreground">
                            <span className="text-foreground font-medium">{step.sent_count}</span> sent
                            {step.failed_count > 0 && (
                              <span className="ml-2 text-destructive">{step.failed_count} failed</span>
                            )}
                          </div>
                          {step.is_active ? (
                            <Badge className="bg-emerald-500/10 text-emerald-500 text-xs">Active</Badge>
                          ) : (
                            <Badge variant="secondary" className="text-xs">Inactive</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  variant = "default",
}: {
  icon: any;
  label: string;
  value: string | number;
  variant?: "default" | "destructive";
}) {
  return (
    <div className="rounded-xl border border-border/50 bg-card px-5 py-4">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className={`h-4 w-4 ${variant === "destructive" ? "text-destructive" : ""}`} />
        <span className="text-xs">{label}</span>
      </div>
      <p className={`mt-1 text-2xl font-bold ${variant === "destructive" ? "text-destructive" : "text-foreground"}`}>
        {value}
      </p>
    </div>
  );
}
