import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { Check, ArrowRight, Loader2, Play } from "lucide-react";
import cover15Questions from "@/assets/resources/cover-15-questions.jpg";
import alpLogo from "@/assets/ALP_LOGO_MOUNTAIN.png";
import videoThumbnail from "@/assets/video-thumbnail-15q.jpg";
import { toast } from "sonner";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.45, ease: "easeOut" as const },
  }),
};

const insideBullets = [
  "The discovery framework that positions you as the expert from the first conversation",
  "Uncover the real reason homeowners want the project — sell to emotion, not budget",
  "Questions that make homeowners sell themselves on the premium option",
  "Eliminate price objections before they come up by reframing value early",
];

const stats = [
  { value: "$2.5B+", label: "Closed in Construction Sales" },
  { value: "1,000+", label: "Contractors Trained" },
  { value: "20+", label: "Years in the Industry" },
];

function QuickVideo() {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="relative overflow-hidden rounded-xl" style={{ paddingTop: "56.25%" }}>
      {!isPlaying ? (
        <div
          className="absolute inset-0 cursor-pointer group"
          onClick={() => setIsPlaying(true)}
        >
          <img src={videoThumbnail} alt="Watch quick explanation" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-primary/90 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <Play className="w-7 h-7 md:w-9 md:h-9 text-primary-foreground ml-1" fill="currentColor" />
            </div>
          </div>
        </div>
      ) : (
        <iframe
          src="https://iframe.cloudflarestream.com/cd6b1bcbc287aaf9bfcfb0939222c6ff?autoplay=true"
          loading="lazy"
          style={{ border: "none", position: "absolute", top: 0, left: 0, height: "100%", width: "100%" }}
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
          allowFullScreen
        />
      )}
    </div>
  );
}

function OptInForm({ name, setName, email, setEmail, loading, onSubmit }: {
  name: string; setName: (v: string) => void;
  email: string; setEmail: (v: string) => void;
  loading: boolean; onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-3">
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
            Get the 15 Questions Free
            <ArrowRight className="ml-2 h-4 w-4" />
          </>
        )}
      </Button>
      <p className="text-center text-[11px] text-muted-foreground/70">
        Instant download · No spam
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

      supabase.functions.invoke("send-lead-email", {
        body: { name: name.trim(), email: email.trim(), tag: "alp-fifteen-questions" },
      }).catch(console.error);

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

      <div className="mx-auto max-w-6xl px-4 py-8 md:py-16">
        {/* ══════════ ABOVE THE FOLD ══════════ */}
        <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Left — Headline + Proof + Form */}
          <div>
            <motion.p
              custom={0}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary"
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
              15 Questions That Help Contractors Close{" "}
              <span className="text-gradient">$100K+ Outdoor Living Projects</span> Without{" "}
              <span className="text-gradient">Competing on Price</span>
            </motion.h1>

            {/* Gold proof line */}
            <motion.p
              custom={2}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mt-3 text-sm font-medium text-primary/80"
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
              <OptInForm
                name={name} setName={setName}
                email={email} setEmail={setEmail}
                loading={loading} onSubmit={handleSubmit}
              />
            </motion.div>
          </div>

          {/* Right — PDF mockup (desktop only) */}
          <motion.div
            custom={2}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="hidden lg:flex flex-col items-center justify-center sticky top-20"
          >
            <div className="relative">
              <div className="absolute -inset-8 rounded-3xl bg-primary/8 blur-3xl" />
              <div className="absolute -inset-16 rounded-full bg-primary/4 blur-[60px]" />
              <img
                src={cover15Questions}
                alt="15 High-Ticket Sales Questions guide cover"
                className="relative w-80 rounded-lg shadow-[0_20px_60px_-15px_hsl(var(--primary)/0.25)] ring-1 ring-primary/10 lg:w-96"
              />
            </div>
          </motion.div>
        </div>

        {/* ══════════ BELOW THE FOLD ══════════ */}

        {/* Inside the Free Download */}
        <motion.div
          custom={0}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeUp}
          className="mx-auto mt-20 max-w-2xl"
        >
          <h2 className="font-display text-center text-2xl font-bold text-foreground md:text-3xl">
            Inside the <span className="text-gradient">Free Download</span>
          </h2>
          <div className="mx-auto mt-1 h-px w-12 bg-primary/40" />
          <ul className="mt-8 space-y-4">
            {insideBullets.map((b, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-foreground/80 md:text-base">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Video — right after bullets */}
        <motion.div
          custom={1}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeUp}
          className="mx-auto mt-10 max-w-2xl"
        >
          <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-primary/70">
            Hear From Marshall ↓
          </p>
          <QuickVideo />
        </motion.div>

        {/* Stats bar */}
        <motion.div
          custom={1}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeUp}
          className="mt-16 flex flex-wrap items-center justify-center gap-8 border-t border-border/30 pt-10 md:gap-16"
        >
          {stats.map((s, i) => (
            <div key={i} className="text-center">
              <p className="font-display text-2xl font-bold text-primary md:text-3xl">{s.value}</p>
              <p className="mt-1 text-xs text-muted-foreground md:text-sm">{s.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Lead testimonial */}
        <motion.div
          custom={2}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeUp}
          className="mx-auto mt-12 max-w-2xl"
        >
          <div className="rounded-xl border border-primary/20 bg-primary/5 px-6 py-6 sm:px-8 sm:py-7">
            <p className="text-base italic text-foreground/90 leading-relaxed sm:text-lg">
              "These questions changed how we run consultations. Our close rate jumped immediately — and we stopped competing on price."
            </p>
            <p className="mt-3 text-sm font-medium text-primary">
              — Outdoor Living Contractor, TX
            </p>
          </div>
        </motion.div>

        {/* Repeat CTA */}
        <motion.div
          custom={3}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeUp}
          className="mx-auto mt-12 max-w-md"
        >
          <OptInForm
            name={name} setName={setName}
            email={email} setEmail={setEmail}
            loading={loading} onSubmit={handleSubmit}
          />
        </motion.div>

        {/* Remaining testimonials */}
        <motion.div
          custom={4}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeUp}
          className="mx-auto mt-12 max-w-2xl space-y-4"
        >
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
        </motion.div>

        {/* Video — moved to bottom */}
        <motion.div
          custom={5}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeUp}
          className="mx-auto mt-16 max-w-2xl"
        >
          <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-primary/70">
            Hear From Marshall ↓
          </p>
          <QuickVideo />
        </motion.div>

        {/* Footer credit */}
        <p className="mt-10 text-center text-sm text-muted-foreground">
          All Rights Reserved. ALP Sales.
        </p>
      </div>
    </div>
  );
}
