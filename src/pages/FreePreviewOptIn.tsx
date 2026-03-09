import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { Check, ArrowRight, Loader2, Play } from "lucide-react";
import alpLogo from "@/assets/ALP_LOGO_MOUNTAIN.png";
import trailerThumbnail from "@/assets/trailer-thumbnail.jpg";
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

const bullets = [
  "Watch the first full lesson — no credit card, no commitment",
  "See the exact sales framework used to close $100K+ outdoor living projects",
  "Learn why most contractors lose deals before the homeowner even sees a price",
  "Discover how to position yourself as the premium option — not the cheapest bid",
];

function TrailerPreview() {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="relative overflow-hidden rounded-xl" style={{ paddingTop: "56.25%" }}>
      {!isPlaying ? (
        <div
          className="absolute inset-0 cursor-pointer group"
          onClick={() => setIsPlaying(true)}
        >
          <img src={trailerThumbnail} alt="Watch course preview" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-primary/90 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <Play className="w-7 h-7 md:w-9 md:h-9 text-primary-foreground ml-1" fill="currentColor" />
            </div>
          </div>
          <div className="absolute bottom-3 left-3 right-3">
            <span className="inline-block rounded-md bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
              ▶ Watch 60-Second Preview
            </span>
          </div>
        </div>
      ) : (
        <iframe
          src="https://iframe.cloudflarestream.com/2c1e4ee8014d96c101f4715e3e498fed?autoplay=true"
          loading="lazy"
          style={{ border: "none", position: "absolute", top: 0, left: 0, height: "100%", width: "100%" }}
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
          allowFullScreen
        />
      )}
    </div>
  );
}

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

      if (error) throw error;

      // Fire emails in background
      supabase.functions.invoke("send-preview-email", {
        body: { name: name.trim(), email: email.trim() },
      }).catch(console.error);

      supabase.functions.invoke("push-to-kajabi", {
        body: { name: name.trim(), email: email.trim(), tag: "alp-free-preview" },
      }).catch(console.error);

      // Redirect directly to the free preview lesson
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

      <div className="mx-auto max-w-6xl px-4 py-8 md:py-16">
        {/* ══════════ ABOVE THE FOLD ══════════ */}
        <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Left — Headline + Form */}
          <div>
            <motion.p
              custom={0}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary"
            >
              Free Course Preview
            </motion.p>

            <motion.h1
              custom={1}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="font-display text-3xl font-bold leading-tight text-foreground md:text-4xl lg:text-5xl"
            >
              Watch How Top Contractors Close{" "}
              <span className="text-gradient">$100K+ Projects</span> Without{" "}
              <span className="text-gradient">Competing on Price</span>
            </motion.h1>

            <motion.p
              custom={2}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mt-3 text-sm font-medium text-primary/80"
            >
              Free access · No credit card required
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
                  Instant access · No spam
                </p>
              </form>
            </motion.div>
          </div>

          {/* Right — Trailer video (desktop) */}
          <motion.div
            custom={2}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="hidden lg:block sticky top-20"
          >
            <TrailerPreview />
          </motion.div>
        </div>

        {/* Mobile trailer */}
        <motion.div
          custom={3}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mt-8 lg:hidden"
        >
          <TrailerPreview />
        </motion.div>

        {/* ══════════ BELOW THE FOLD ══════════ */}

        {/* What You'll See in the Free Preview */}
        <motion.div
          custom={0}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeUp}
          className="mx-auto mt-20 max-w-2xl"
        >
          <h2 className="font-display text-center text-2xl font-bold text-foreground md:text-3xl">
            What You'll See in the <span className="text-gradient">Free Preview</span>
          </h2>
          <div className="mx-auto mt-1 h-px w-12 bg-primary/40" />
          <ul className="mt-8 space-y-4">
            {bullets.map((b, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-foreground/80 md:text-base">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Stats bar */}
        <motion.div
          custom={1}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeUp}
          className="mt-16 grid grid-cols-3 border-t border-border/30 pt-10 gap-4 md:gap-16 md:flex md:flex-wrap md:items-center md:justify-center"
        >
          {[
            { value: "$2.5B+", label: "Closed in Construction Sales" },
            { value: "1,000+", label: "Contractors Trained" },
            { value: "20+", label: "Years in the Industry" },
          ].map((s, i) => (
            <div key={i} className="text-center">
              <p className="font-display text-2xl font-bold text-primary md:text-3xl">{s.value}</p>
              <p className="mt-1 text-xs text-muted-foreground md:text-sm">{s.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Testimonial */}
        <motion.div
          custom={2}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeUp}
          className="mx-auto mt-12 max-w-2xl"
        >
          <div className="rounded-xl border border-border/30 bg-secondary/30 px-6 py-6 sm:px-8 sm:py-7">
            <p className="text-base italic text-foreground/90 leading-relaxed sm:text-lg">
              "This changed how we run every consultation. Our close rate jumped immediately — and we stopped competing on price."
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
              Instant access · No spam
            </p>
          </form>
        </motion.div>

        <p className="mt-10 text-center text-sm text-muted-foreground">
          All Rights Reserved. ALP Sales.
        </p>
      </div>
    </div>
  );
}
