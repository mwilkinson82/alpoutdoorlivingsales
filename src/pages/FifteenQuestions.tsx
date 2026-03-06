import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { Check, ArrowRight, Loader2 } from "lucide-react";
import cover15Questions from "@/assets/resources/cover-15-questions.jpg";
import alpLogo from "@/assets/ALP_LOGO_MOUNTAIN.png";
import { toast } from "sonner";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.5, ease: "easeOut" as const },
  }),
};

const bullets = [
  "The exact discovery framework used to close $100K+ outdoor living projects",
  "How to uncover the real pain behind a backyard transformation — before presenting price",
  "The questions that make homeowners sell themselves on premium packages",
  "Why most contractors lose the deal in the first 10 minutes — and how to fix it",
];

const stats = [
  { value: "$2.5B+", label: "In Construction Sales" },
  { value: "1,000+", label: "Contractors Trained" },
  { value: "20+", label: "Years in the Industry" },
];

export default function FifteenQuestions() {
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
      // Save lead to database
      const { error } = await supabase.from("leads").insert({
        name: name.trim(),
        email: email.trim(),
        source: "fifteenquestions",
        utm_source: searchParams.get("utm_source") || null,
        utm_medium: searchParams.get("utm_medium") || null,
        utm_campaign: searchParams.get("utm_campaign") || null,
      });

      if (error) throw error;

      // Call push-to-kajabi edge function (non-blocking)
      supabase.functions.invoke("push-to-kajabi", {
        body: { name: name.trim(), email: email.trim(), tag: "alp-fifteen-questions" },
      }).catch(console.error);

      navigate("/fifteenquestions-thankyou");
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

      <div className="mx-auto max-w-6xl px-4 py-12 md:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Left — Copy */}
          <div>
            <motion.p
              custom={0}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary"
            >
              Free Download
            </motion.p>

            <motion.h1
              custom={1}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="font-display text-3xl font-bold leading-tight text-foreground md:text-4xl lg:text-5xl"
            >
              The 15 Questions That Separate{" "}
              <span className="text-gradient">$35K Contractors</span> From{" "}
              <span className="text-gradient">$140K Contractors</span>
            </motion.h1>

            <motion.p
              custom={2}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mt-4 text-base text-muted-foreground md:text-lg"
            >
              The professional discovery framework used to close high-ticket
              outdoor living projects — without discounting, chasing, or
              losing authority.
            </motion.p>

            <motion.ul
              custom={3}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mt-6 space-y-3"
            >
              {bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-foreground/80 md:text-base">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{b}</span>
                </li>
              ))}
            </motion.ul>

            {/* Form — mobile only (shows below bullets on small screens) */}
            <motion.form
              custom={4}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              onSubmit={handleSubmit}
              className="mt-8 space-y-3 lg:hidden"
            >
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
                className="w-full glow-md text-base font-semibold h-12"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    Send Me the Guide
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Free instant download. No spam. Unsubscribe anytime.
              </p>
            </motion.form>
          </div>

          {/* Right — PDF mockup + form (desktop) */}
          <motion.div
            custom={2}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="flex flex-col items-center"
          >
            <div className="relative mb-8">
              {/* Decorative glow rings */}
              <div className="absolute -inset-8 rounded-3xl bg-primary/8 blur-3xl" />
              <div className="absolute -inset-16 rounded-full bg-primary/4 blur-[60px]" />
              {/* Subtle grid pattern behind */}
              <div
                className="absolute -inset-12 opacity-[0.03]"
                style={{
                  backgroundImage:
                    "linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              />
              {/* Floating accent dots */}
              <div className="absolute -top-6 -right-6 h-3 w-3 rounded-full bg-primary/30 blur-[2px]" />
              <div className="absolute -bottom-4 -left-8 h-2 w-2 rounded-full bg-primary/20 blur-[1px]" />
              <div className="absolute top-1/3 -right-10 h-1.5 w-1.5 rounded-full bg-primary/25" />
              <img
                src={cover15Questions}
                alt="15 High-Ticket Sales Questions guide cover"
                className="relative w-72 rounded-lg shadow-[0_20px_60px_-15px_hsl(var(--primary)/0.25)] ring-1 ring-primary/10 md:w-80 lg:w-96"
              />
            </div>

            {/* Form — desktop only */}
            <form
              onSubmit={handleSubmit}
              className="hidden w-full max-w-sm space-y-3 lg:block"
            >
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
                className="w-full glow-md text-base font-semibold h-12"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    Send Me the Guide
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Free instant download. No spam. Unsubscribe anytime.
              </p>
            </form>
          </motion.div>
        </div>

        {/* Credibility bar */}
        <motion.div
          custom={5}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mt-16 flex flex-wrap items-center justify-center gap-8 border-t border-border/30 pt-10 md:gap-16"
        >
          {stats.map((s, i) => (
            <div key={i} className="text-center">
              <p className="font-display text-2xl font-bold text-primary md:text-3xl">
                {s.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground md:text-sm">
                {s.label}
              </p>
            </div>
          ))}
        </motion.div>

        {/* Marshall credit */}
        <p className="mt-10 text-center text-sm text-muted-foreground">
          Created by <span className="font-medium text-foreground">Marshall Wilkinson</span> — Founder, ALP Outdoor Living Sales
        </p>
      </div>
    </div>
  );
}
