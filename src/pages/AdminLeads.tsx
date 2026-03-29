import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle2, XCircle, Loader2, RefreshCw, Mail, Zap, Download } from "lucide-react";

interface Lead {
  id: string;
  name: string;
  email: string;
  source: string;
  opted_in_at: string;
  converted: boolean;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  email_delivered: boolean;
  resend_id: string | null;
  delivered_at: string | null;
}

export default function AdminLeads() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeads = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) {
        setError("Not authenticated");
        setLoading(false);
        return;
      }

      const { data, error: fnError } = await supabase.functions.invoke("list-leads");
      if (fnError) throw fnError;
      setLeads(data.leads || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to load leads");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user) {
      fetchLeads();
    }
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
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="font-display text-2xl font-bold text-foreground">Lead Dashboard</h1>
              <p className="text-sm text-muted-foreground">{leads.length} total leads</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate("/admin/drips")}>
              <Zap className="mr-2 h-4 w-4" />
              Drip Campaigns
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={leads.length === 0}
              onClick={() => {
                const headers = ["Name", "Email", "Source", "Opted In", "Converted", "Email Delivered", "UTM Source", "UTM Medium", "UTM Campaign"];
                const rows = leads.map((l) => [
                  l.name,
                  l.email,
                  l.source,
                  l.opted_in_at,
                  l.converted ? "Yes" : "No",
                  l.email_delivered ? "Yes" : "No",
                  l.utm_source || "",
                  l.utm_medium || "",
                  l.utm_campaign || "",
                ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","));
                const csv = [headers.join(","), ...rows].join("\n");
                const blob = new Blob([csv], { type: "text/csv" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
            <Button variant="outline" size="sm" onClick={fetchLeads} disabled={loading}>
              <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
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
        ) : leads.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Mail className="mb-3 h-12 w-12 opacity-40" />
            <p>No leads yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border/50">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50 bg-muted/30">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Name</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Email</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Source</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Email Sent</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Opted In</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">UTM</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id} className="border-b border-border/30 hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">{lead.name}</td>
                    <td className="px-4 py-3 text-foreground/80">
                      <a href={`mailto:${lead.email}`} className="hover:text-primary transition-colors">
                        {lead.email}
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary" className="text-xs">{lead.source}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      {lead.email_delivered ? (
                        <div className="flex items-center gap-1.5 text-emerald-500">
                          <CheckCircle2 className="h-4 w-4" />
                          <span className="text-xs">Delivered</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-amber-500">
                          <XCircle className="h-4 w-4" />
                          <span className="text-xs">Pending</span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(lead.opted_in_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {[lead.utm_source, lead.utm_medium, lead.utm_campaign]
                        .filter(Boolean)
                        .join(" / ") || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
