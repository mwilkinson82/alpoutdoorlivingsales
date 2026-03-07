import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { Check, ArrowRight, Loader2, Search, MessageSquare, Lightbulb, Play } from "lucide-react";
import cover15Questions from "@/assets/resources/cover-15-questions.jpg";
import videoCover from "@/assets/video-cover.jpg";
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
  "How to uncover the real reason homeowners buy — before presenting price",
  "The questions that make homeowners sell themselves on premium solutions",
  "Why most contractors lose the deal in the first 10 minutes — and how to fix it",
  "Why homeowners say \"let me think about it\" — and what it actually means",
];

const stats = [
  { value: "$2.5B+", label: "Closed in Construction Sales" },
  { value: "1,000+", label: "Contractors Trained" },
  { value: "20+", label: "Years in the Industry" },
];

const whyPoints = [
  { icon: Search, text: "What they actually want" },
  { icon: Lightbulb, text: "Why the project matters now" },
  { icon: MessageSquare, text: "What problem they need solved" },
];

function WelcomeVideo() {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="relative overflow-hidden rounded-xl" style={{ paddingTop: "56.25%" }}>
      {!isPlaying ? (
        <div
          className="absolute inset-0 cursor-pointer group"
          onClick={() => setIsPlaying(true)}
        >
          <img
            src={videoCover}
            alt="Marshall Wilkinson welcome video"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center transition-colors group-hover:bg-black/40">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-primary/90 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <Play className="w-7 h-7 md:w-9 md:h-9 text-primary-foreground ml-1" fill="currentColor" />
            </div>
          </div>
        </div>
      ) : (
        <iframe
          src="https://iframe.cloudflarestream.com/9abc59f794bea71dae375bcc3d91845c?autoplay=true"
          loading="lazy"
          style={{ border: "none", position: "absolute", top: 0, left: 0, height: "100%", width: "100%" }}
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
          allowFullScreen
        />
      )}
    </div>
  );
}

function OptInForm({
  name,
  setName,
  email,
  setEmail,
  loading,
  onSubmit,
  className = "",
}: {
  name: string;
  setName: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  loading: boolean;
  onSubmit: (e: React.FormEvent) => void;
  className?: string;
}) {
  return (
    <form onSubmit={onSubmit} className={`space-y-3 ${className}`}>
      <p className="text-center text-sm text-muted-foreground font-medium">
        Enter your info and I'll send the questions instantly.
      </p>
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
            Send Me the 15 Questions
            <ArrowRight className="ml-2 h-4 w-4" />
          </>
        )}
      </Button>
      <p className="text-center text-[11px] text-muted-foreground/70">
        Free instant download · Takes 10 seconds · No spam
      </p>
    </form>
  );
}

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
      const { error } = await supabase.from("leads").insert({
        name: name.trim(),
        email: email.trim(),
        source: "fifteenquestions",
        utm_source: searchParams.get("utm_source") || null,
        utm_medium: searchParams.get("utm_medium") || null,
        utm_campaign: searchParams.get("utm_campaign") || null,
      });

      if (error) throw error;

      // Send PDF email + notification (critical path)
      supabase.functions.invoke("send-lead-email", {
        body: { name: name.trim(), email: email.trim(), tag: "alp-fifteen-questions" },
      }).catch(console.error);

      // Sync to Kajabi (non-critical, fire-and-forget)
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

      <div className="mx-auto max-w-6xl px-4 py-8 md:py-20">
        {/* ── Hero Section — Mobile: Headline → Form → Image. Desktop: Side-by-side ── */}
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Left — Copy + Mobile Form */}
          <div>
            <motion.p
              custom={0}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mb-1 text-xs font-semibold uppercase tracking-widest text-primary"
            >
              Free Download
            </motion.p>

            <motion.p
              custom={0.5}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mb-4 text-sm font-medium text-muted-foreground md:text-base"
            >
              For Contractors Selling $50K–$200K Outdoor Living Projects
            </motion.p>

            <motion.h1
              custom={1}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="font-display text-3xl font-bold leading-tight text-foreground md:text-4xl lg:text-5xl"
            >
              15 Questions That Help Contractors Close{" "}
              <span className="text-gradient">$100K+ Outdoor Living Projects</span> Without{" "}
              <span className="text-gradient">Competing on Price</span>
            </motion.h1>

            {/* Authority subheadline */}
            <motion.p
              custom={1.5}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mt-3 text-sm font-medium text-primary/80 md:text-base"
            >
              Used to close over $2.5B in construction sales and train 1,000+ contractors nationwide.
            </motion.p>

            {/* ── MOBILE FORM — immediately after headline ── */}
            <motion.div
              custom={2}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mt-6 lg:hidden"
            >
              <OptInForm
                name={name}
                setName={setName}
                email={email}
                setEmail={setEmail}
                loading={loading}
                onSubmit={handleSubmit}
              />
            </motion.div>

            {/* Bullets — pushed below form on mobile */}
            <motion.ul
              custom={3}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mt-8 space-y-3"
            >
              {bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-foreground/80 md:text-base">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{b}</span>
                </li>
              ))}
            </motion.ul>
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
              <div className="absolute -inset-8 rounded-3xl bg-primary/8 blur-3xl" />
              <div className="absolute -inset-16 rounded-full bg-primary/4 blur-[60px]" />
              <div
                className="absolute -inset-12 opacity-[0.03]"
                style={{
                  backgroundImage:
                    "linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              />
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
            <OptInForm
              name={name}
              setName={setName}
              email={email}
              setEmail={setEmail}
              loading={loading}
              onSubmit={handleSubmit}
              className="hidden w-full max-w-sm lg:block"
            />
          </motion.div>
        </div>

        {/* ── Video Section ── */}
        <motion.div
          custom={5}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mx-auto mt-20 max-w-2xl"
        >
          <p className="mb-4 text-center text-xs font-semibold uppercase tracking-widest text-primary">
            Watch: Why Most Contractors Lose the Sale
          </p>
          <WelcomeVideo />
          <p className="mt-4 text-center text-sm italic text-muted-foreground">
            "Contractors lose deals because they start talking before they diagnose the problem."
          </p>
        </motion.div>

        {/* ── Why Contractors Lose Deals Section ── */}
        <motion.div
          custom={5}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mx-auto mt-20 max-w-2xl text-center"
        >
          <h2 className="font-display text-2xl font-bold text-foreground md:text-3xl">
            Why Most Outdoor Living Contractors <span className="text-gradient">Lose the Sale</span>
          </h2>
          <div className="mx-auto mt-1 h-px w-12 bg-primary/40" />
          <p className="mt-5 text-base text-muted-foreground md:text-lg">
            Most contractors try to <span className="italic">sell</span> projects.
            <br />
            <span className="font-medium text-foreground">Professionals diagnose problems first.</span>
          </p>
          <p className="mt-3 text-base text-muted-foreground md:text-lg">
            When you ask the right questions, homeowners reveal:
          </p>

          <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:justify-center sm:gap-8">
            {whyPoints.map((p, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                  <p.icon className="h-4 w-4 text-primary" />
                </div>
                <span className="text-sm font-medium text-foreground/90">{p.text}</span>
              </div>
            ))}
          </div>

          <p className="mt-6 text-base font-medium text-foreground/80">
            This guide gives you the 15 questions that reveal those answers.
          </p>
        </motion.div>

        {/* ── Credibility bar ── */}
        <motion.div
          custom={6}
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

        {/* ── Testimonials ── */}
        <motion.div
          custom={7}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mx-auto mt-12 max-w-2xl"
        >
          <div className="space-y-4">
            <div className="rounded-xl border border-border/30 bg-secondary/30 px-5 py-5 sm:px-8 sm:py-6">
              <p className="text-sm italic text-foreground/85 leading-relaxed sm:text-base">
                "These questions changed how we run consultations. Our close rate jumped immediately — and we stopped competing on price."
              </p>
              <p className="mt-3 text-xs font-medium text-primary sm:text-sm">
                — Outdoor Living Contractor, TX
              </p>
            </div>
            <div className="rounded-xl border border-border/30 bg-secondary/30 px-5 py-5 sm:px-8 sm:py-6">
              <p className="text-sm italic text-foreground/85 leading-relaxed sm:text-base">
                "I've been with Marshall for years now, he never ceases to amaze how much knowledge and understanding he has about every aspect of construction. He's the best salesperson and operator I've ever come across. Crazy that this is free."
              </p>
              <p className="mt-3 text-xs font-medium text-primary sm:text-sm">
                — Design Build Contractor, KY
              </p>
            </div>
            <div className="rounded-xl border border-border/30 bg-secondary/30 px-5 py-5 sm:px-8 sm:py-6">
              <p className="text-sm italic text-foreground/85 leading-relaxed sm:text-base">
                "The Outdoor Living Contractor Sales Course has changed my entire perspective on how to sell our services. I am much more confident, at ease and successful! Thank you Marshall!"
              </p>
              <p className="mt-3 text-xs font-medium text-primary sm:text-sm">
                — Hardscape Contractor, NJ
              </p>
            </div>
          </div>
        </motion.div>

        {/* Marshall credit */}
        <p className="mt-10 text-center text-sm text-muted-foreground">
          Created by <span className="font-medium text-foreground">Marshall Wilkinson</span> — Founder, ALP Outdoor Living Sales
        </p>
      </div>
    </div>
  );
}
