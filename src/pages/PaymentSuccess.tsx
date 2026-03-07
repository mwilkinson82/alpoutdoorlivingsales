import { useEffect, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, ArrowRight, X } from "lucide-react";

const LIVE_QA_PRICE_ID = "price_1T82kPJdDAUSVXbNwo96WYVT";
const DEMO_COURSE_ID = "a1b2c3d4-e5f6-7890-abcd-ef1234567890";

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const navigate = useNavigate();
  const { user } = useAuth();
  const [status, setStatus] = useState<"loading" | "verified" | "error">("loading");
  const [paymentEmail, setPaymentEmail] = useState<string | null>(null);
  const [courseId, setCourseId] = useState<string | null>(null);
  const [showUpsell, setShowUpsell] = useState(true);
  const [upsellLoading, setUpsellLoading] = useState(false);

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
        setStatus("verified");
      } catch {
        setStatus("error");
      }
    };

    verify();
  }, [sessionId]);

  // If user is already logged in and payment is verified, check for upsell
  useEffect(() => {
    if (status !== "verified" || !user || !courseId) return;

    // Record purchase
    supabase.functions.invoke("verify-session", {
      body: { session_id: sessionId },
    });

    // If they skip the upsell, redirect
    if (!showUpsell) {
      navigate(`/course/${courseId}`, { replace: true });
    }
  }, [status, user, courseId, sessionId, navigate, showUpsell]);

  const handleUpsellBuy = async () => {
    setUpsellLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          email: paymentEmail,
          upsell_price_id: LIVE_QA_PRICE_ID,
        },
      });
      if (error) throw error;
      if (data?.url) {
        window.location.href = data.url;
      }
    } catch {
      setUpsellLoading(false);
    }
  };

  const handleSkipUpsell = () => {
    setShowUpsell(false);
    if (user && courseId) {
      navigate(`/course/${courseId}`, { replace: true });
    }
  };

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

  // Payment verified — show upsell if applicable, then account creation for guests
  if (showUpsell && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-lg text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <CheckCircle2 className="h-8 w-8 text-primary" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Payment Successful!
          </h1>

          {/* Upsell offer */}
          <div className="mt-8 rounded-xl border border-primary/30 bg-card p-6 text-left glow-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
              One-Time Offer
            </p>
            <h3 className="font-display text-lg font-bold text-foreground">
              Live Q&A Group Call with Marshall
            </h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Join Marshall on <strong>Friday, April 18th at 10:00 AM Eastern</strong> for a live group coaching session. Review real deals, get personalized feedback on your sales conversations, and see the ALP system demonstrated live.
            </p>
            <p className="mt-3 font-display text-2xl font-bold text-primary">$197</p>
            <p className="text-xs text-muted-foreground">One-time payment. Limited spots. Zoom link sent before the call.</p>

            <Button
              size="lg"
              className="w-full mt-4 glow-md font-bold"
              onClick={handleUpsellBuy}
              disabled={upsellLoading}
            >
              {upsellLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Add to My Order — $197"}
            </Button>
          </div>

          <button
            onClick={handleSkipUpsell}
            className="mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            No thanks, continue to create my account →
          </button>

          {/* Account creation below upsell */}
          <div className="mt-8 border-t border-border/30 pt-6">
            <p className="text-muted-foreground text-sm">
              Create your account to access the course.
            </p>
            {paymentEmail && (
              <p className="mt-1 text-xs text-muted-foreground">
                Use <span className="font-medium text-foreground">{paymentEmail}</span> to link your purchase.
              </p>
            )}
            <Link
              to={`/signup?email=${encodeURIComponent(paymentEmail || "")}&session_id=${encodeURIComponent(sessionId || "")}`}
            >
              <Button size="lg" className="mt-4 w-full glow-md font-semibold text-base">
                Create Your Account
              </Button>
            </Link>
            <p className="mt-3 text-xs text-muted-foreground">
              Already have an account?{" "}
              <Link to={`/login?session_id=${encodeURIComponent(sessionId || "")}`} className="text-primary hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Logged in user with upsell
  if (showUpsell && user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-lg text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <CheckCircle2 className="h-8 w-8 text-primary" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground">You're In!</h1>

          <div className="mt-8 rounded-xl border border-primary/30 bg-card p-6 text-left glow-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">One-Time Offer</p>
            <h3 className="font-display text-lg font-bold text-foreground">Live Q&A Group Call with Marshall</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Join Marshall on <strong>Friday, April 18th at 10:00 AM Eastern</strong> for a live group coaching session. Review real deals, get personalized feedback, and see the ALP system demonstrated live.
            </p>
            <p className="mt-3 font-display text-2xl font-bold text-primary">$197</p>
            <Button size="lg" className="w-full mt-4 glow-md font-bold" onClick={handleUpsellBuy} disabled={upsellLoading}>
              {upsellLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Add to My Order — $197"}
            </Button>
          </div>

          <button onClick={handleSkipUpsell} className="mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors">
            No thanks, take me to the course →
          </button>
        </div>
      </div>
    );
  }

  // Fallback — no upsell, not logged in
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <CheckCircle2 className="h-8 w-8 text-primary" />
        </div>
        <h1 className="font-display text-2xl font-bold text-foreground">Payment Successful!</h1>
        <p className="mt-3 text-muted-foreground">
          You now have lifetime access. Create your account to get started.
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
