import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { ArrowRight, Loader2, Play, Lock } from "lucide-react";
import alpLogo from "@/assets/ALP_LOGO_MOUNTAIN.png";
import { toast } from "sonner";

const COURSE_ID = "a1b2c3d4-e5f6-7890-abcd-ef1234567890";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.45, ease: "easeOut" as const },
  }),
};

export default function FreePreviewOptIn() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    setLoading(true);
    try {
      const { error } = await supabase.from("leads").insert({
        name: name.trim(),
        email: email.trim(),
        source: "free-preview",
        utm_source: searchParams.get("utm_source") || null,
        utm_medium: searchParams.get("utm_medium") || null,
        utm_campaign: searchParams.get("utm_campaign") || null,
      });

      // Ignore unique constraint violation (duplicate email) — lead already exists
      if (error && !error.message?.includes("duplicate key")) throw error;

      supabase.functions.invoke("send-preview-email", {
        body: { name: name.trim(), email: email.trim() },
      }).catch(console.error);

      supabase.functions.invoke("push-to-kajabi", {
        body: { name: name.trim(), email: email.trim(), tag: "alp-free-preview" },
      }).catch(console.error);

      // Meta Pixel: Lead event
      window.fbq?.('track', 'Lead', { content_name: 'free-preview' });

      navigate(`/course/${COURSE_ID}`);
    } catch (err) {
      console.error("Opt-in error:", err);
      toast.error("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Minimal top bar */}
      <div className="flex h-14 items-center justify-center border-b border-border/30">
        <img src={alpLogo} alt="ALP" className="h-8 w-8 opacity-60" />
      </div>

      <div className="mx-auto max-w-lg px-4 py-8 md:py-16">
        <motion.p
          custom={0}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary"
        >
          Free Preview — Module 1
        </motion.p>

        <motion.h1
          custom={1}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="font-display text-3xl font-bold leading-tight text-foreground md:text-4xl"
        >
          Preview the Course That's Helped 1,000+ Contractors Close{" "}
          <span className="text-gradient">$100K+ Projects</span>
        </motion.h1>

        <motion.p
          custom={2}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mt-3 text-sm text-foreground/70 leading-relaxed"
        >
          Get instant access to a free preview of Module 1 — <em>The Professional Sales Baseline</em> — and see how the ALP method works before you commit.
        </motion.p>

        {/* Proof line */}
        <motion.p
          custom={2}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mt-2 text-sm font-medium text-primary/80"
        >
          $2.5B+ closed · 1,000+ contractors trained
        </motion.p>

        {/* Form */}
        <motion.div
          custom={3}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mt-6"
        >
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              placeholder="Your first name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="h-12 bg-secondary/50 border-border/50 text-base"
            />
            <Input
              type="email"
              placeholder="Your best email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-12 bg-secondary/50 border-border/50 text-base"
            />
            <Button
              type="submit"
              size="lg"
              disabled={loading}
              className="w-full glow-md font-semibold h-14 text-[15px]"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  Watch the Free Preview
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
            <p className="text-center text-[11px] text-muted-foreground/70">
              Instant access · No credit card · No spam
            </p>
          </form>
        </motion.div>

        {/* What you'll preview */}
        <motion.div
          custom={4}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mt-10 rounded-xl border border-border/30 bg-secondary/30 px-5 py-5"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-primary/70 mb-3">
            What You'll Preview
          </p>
          <div className="flex items-start gap-3">
            <Play className="mt-0.5 h-4 w-4 shrink-0 text-primary" fill="currentColor" />
            <div>
              <p className="text-sm font-medium text-foreground">Module 1: The Professional Sales Baseline</p>
              <p className="text-xs text-muted-foreground mt-0.5">Preview the opening module of the 8-lesson course</p>
            </div>
          </div>
          <div className="flex items-start gap-3 mt-3 opacity-50">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium text-foreground/60">Modules 2–8 · Full Sales Toolkit</p>
              <p className="text-xs text-muted-foreground mt-0.5">Unlock the complete system when you're ready</p>
            </div>
          </div>
        </motion.div>

        <p className="mt-10 text-center text-sm text-muted-foreground">
          All Rights Reserved. ALP Sales.
        </p>
      </div>
    </div>
  );
}
