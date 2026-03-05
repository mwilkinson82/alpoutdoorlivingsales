import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Award, Download, Loader2 } from "lucide-react";

interface CertificateSectionProps {
  courseId: string;
  userId: string;
  overallProgress: number;
  totalLessons: number;
  defaultName?: string;
}

export function CertificateSection({
  courseId,
  userId,
  overallProgress,
  totalLessons,
  defaultName = "",
}: CertificateSectionProps) {
  const [studentName, setStudentName] = useState(defaultName);
  const [nameSet, setNameSet] = useState(false);
  const queryClient = useQueryClient();

  const isComplete = overallProgress === 100 && totalLessons > 0;

  // Check for existing certificate
  const { data: existingCert } = useQuery({
    queryKey: ["certificate", courseId, userId],
    queryFn: async () => {
      const { data } = await supabase
        .from("certificates")
        .select("*")
        .eq("course_id", courseId)
        .eq("user_id", userId)
        .maybeSingle();
      return data;
    },
    enabled: !!courseId && !!userId,
  });

  // Generate certificate
  const generateCert = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke(
        "generate-certificate",
        {
          body: { course_id: courseId, student_name: studentName.trim() },
        }
      );
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["certificate", courseId, userId],
      });
      toast.success("Your ALP Certification has been generated!");
      if (data?.certificate?.pdf_url) {
        const link = document.createElement("a");
        link.href = data.certificate.pdf_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.download = `ALP-Certificate.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to generate certificate");
    },
  });

  // Update name from profile when it loads
  if (defaultName && !nameSet) {
    setStudentName(defaultName);
    setNameSet(true);
  }

  if (!isComplete && !existingCert) {
    // Show progress toward certification
    return (
      <div className="rounded-lg border border-border bg-card p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
            <Award className="h-5 w-5 text-muted-foreground" />
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold text-foreground">
              ALP Certification
            </h3>
            <p className="text-xs text-muted-foreground">
              Complete all {totalLessons} lessons to earn your certification
            </p>
          </div>
        </div>
        <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-primary/50 transition-all duration-500"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground text-right">
          {overallProgress}% complete
        </p>
      </div>
    );
  }

  if (existingCert) {
    // Already has certificate
    return (
      <div className="rounded-lg border border-primary/30 bg-primary/5 p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
            <Award className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold text-foreground">
              ALP Certified
            </h3>
            <p className="text-xs text-muted-foreground">
              Certificate #{existingCert.certificate_number}
            </p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mb-3">
          Issued to <span className="text-foreground font-medium">{existingCert.student_name}</span> on{" "}
          {new Date(existingCert.issued_at).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
        {existingCert.pdf_url && (
          <a
            href={existingCert.pdf_url}
            target="_blank"
            rel="noopener noreferrer"
            download={`ALP-Certificate-${existingCert.certificate_number}.pdf`}
          >
            <Button
              size="sm"
              variant="secondary"
              className="gap-2 w-full"
            >
              <Download className="h-3.5 w-3.5" />
              Download Certificate
            </Button>
          </a>
        )}
      </div>
    );
  }

  // Course complete, ready to generate
  return (
    <div className="rounded-lg border border-primary/30 bg-primary/5 p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
          <Award className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h3 className="font-display text-sm font-semibold text-foreground">
            Generate My Certification
          </h3>
          <p className="text-xs text-muted-foreground">
            All lessons completed — claim your ALP designation
          </p>
        </div>
      </div>
      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="cert-name" className="text-xs text-muted-foreground">
            Full name (as you want it printed)
          </Label>
          <Input
            id="cert-name"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Your full name"
            className="h-9 text-sm"
          />
        </div>
        <Button
          onClick={() => generateCert.mutate()}
          disabled={generateCert.isPending || !studentName.trim()}
          className="gap-2 w-full glow-sm font-semibold"
          size="sm"
        >
          {generateCert.isPending ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Award className="h-3.5 w-3.5" />
              Generate My Certification
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
