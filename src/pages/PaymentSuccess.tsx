import { useEffect, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2 } from "lucide-react";

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const navigate = useNavigate();
  const { user } = useAuth();
  const [status, setStatus] = useState<"loading" | "verified" | "error">("loading");
  const [paymentEmail, setPaymentEmail] = useState<string | null>(null);
  const [courseId, setCourseId] = useState<string | null>(null);

  // Verify the payment session
  useEffect(() => {
    if (!sessionId) {
      setStatus("error");
      return;
    }

    const verify = async () => {
      try {
        const { data, error } = await supabase.functions.invoke("verify-session", {
          body: { session_id: sessionId },
        });

        if (error || !data?.paid) {
          setStatus("error");
          return;
        }

        setPaymentEmail(data.email);
        setCourseId(data.course_id);
        // Meta Pixel: Purchase event
        window.fbq?.('track', 'Purchase', { currency: 'USD', value: 297.00 });

        setStatus("verified");
      } catch {
        setStatus("error");
      }
    };

    verify();
  }, [sessionId]);

  // If user is already logged in and payment is verified, record purchase then redirect
  useEffect(() => {
    if (status !== "verified" || !user || !courseId) return;

    // Re-invoke to record the purchase with auth token
    supabase.functions.invoke("verify-session", {
      body: { session_id: sessionId },
    }).then(() => {
      // Short delay so they see the success screen
      setTimeout(() => {
        navigate(`/course/${courseId}`, { replace: true });
      }, 2500);
    });
  }, [status, user, courseId, sessionId, navigate]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground">Confirming your payment...</p>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="max-w-md text-center">
          <h1 className="font-display text-2xl font-bold text-foreground">Something went wrong</h1>
          <p className="mt-2 text-muted-foreground">
            We couldn't verify your payment. If you were charged, please contact support.
          </p>
          <Link to="/">
            <Button className="mt-6">Go Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Logged-in user — show brief success, auto-redirect
  if (user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-md text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <CheckCircle2 className="h-8 w-8 text-primary" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground">You're In!</h1>
          <p className="mt-3 text-muted-foreground">
            Payment confirmed. Check your email for details. Redirecting to your course...
          </p>
          <Loader2 className="mx-auto mt-4 h-5 w-5 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  // Guest — prompt to create account
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <CheckCircle2 className="h-8 w-8 text-primary" />
        </div>
        <h1 className="font-display text-2xl font-bold text-foreground">Payment Successful!</h1>
        <p className="mt-3 text-muted-foreground">
          You now have lifetime access. Check your email for a welcome message, then create your account to get started.
        </p>
        {paymentEmail && (
          <p className="mt-2 text-sm text-muted-foreground">
            Use <span className="font-medium text-foreground">{paymentEmail}</span> to link your purchase.
          </p>
        )}
        <Link to={`/signup?email=${encodeURIComponent(paymentEmail || "")}&session_id=${encodeURIComponent(sessionId || "")}`}>
          <Button size="lg" className="mt-6 w-full glow-md font-semibold text-base">Create Your Account</Button>
        </Link>
        <p className="mt-4 text-xs text-muted-foreground">
          Already have an account?{" "}
          <Link to={`/login?session_id=${encodeURIComponent(sessionId || "")}`} className="text-primary hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
