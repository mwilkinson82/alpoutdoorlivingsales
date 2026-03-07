import { useState } from "react";
import { Link } from "react-router-dom";
import { useCheckout } from "@/hooks/useCheckout";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { motion } from "framer-motion";
import {
  Play,
  DollarSign,
  Check,
  X,
  Star,
  Award,
  Shield,
  Target,
  TrendingUp,
} from "lucide-react";
import alpLogo from "@/assets/ALP_LOGO_MOUNTAIN.png";
import marshallSpeaking from "@/assets/marshall-speaking.jpg";
import certificateMockup from "@/assets/certificate-mockup.png";

import coverDealMaking from "@/assets/resources/cover-deal-making.jpg";
import cover15Questions from "@/assets/resources/cover-15-questions.jpg";
import cover5Ways from "@/assets/resources/cover-5-ways.jpg";
import coverFieldSheet from "@/assets/resources/cover-field-sheet.jpg";

const DEMO_COURSE_ID = "a1b2c3d4-e5f6-7890-abcd-ef1234567890";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.5, ease: "easeOut" as const },
  }),
};

const sectionVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" as const },
  },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

const staggerItem = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" as const },
  },
};

const ladderSteps = [
  { title: "Authority", description: "They trust you as the professional advisor." },
  { title: "Problem Clarity", description: "They recognize what is not working in the space." },
  { title: "Pain Identification", description: "They understand the problem must be solved." },
  { title: "Vision", description: "They can clearly see the finished transformation." },
  { title: "Investment Alignment", description: "The investment matches the expected outcome." },
  { title: "Execution Confidence", description: "They believe you can deliver the project." },
  { title: "Commitment", description: "The homeowner decides to move forward." },
];

const benefits = [
  {
    icon: DollarSign,
    title: "Turn $80K Patio Bids Into $140K Projects",
    description: "Stop underbidding outdoor kitchens, pools, and hardscapes. Learn to present premium packages that clients say yes to.",
  },
  {
    icon: TrendingUp,
    title: "End the Feast-or-Famine Cycle",
    description: "Build a pipeline system that keeps high-ticket backyard projects closing year-round.",
  },
  {
    icon: Target,
    title: "Stop Hearing 'We Need to Think About It'",
    description: "Learn how to stabilize the decision before objections appear — so homeowners move forward instead of delaying.",
  },
  {
    icon: Shield,
    title: "Stop Competing on Price",
    description: "Position yourself as the authority so homeowners choose you before they even hear your number.",
  },
];

const testimonials = [
  {
    name: "Jake R.",
    role: "Outdoor Living Contractor, FL",
    headline: "Closed 8 out of 10 patio proposals in my first month.",
    quote: "Before ALP, I was hovering around a 30% close rate. After implementing the system, my confidence changed — and so did my results.",
    stars: 5,
  },
  {
    name: "Chris D.",
    role: "Hardscape Company Owner, TX",
    headline: "Scaled from $800K to $2.1M in one season.",
    quote: "This isn't theory. Marshall teaches exactly what to say, how to position value, and when to apply pressure.",
    stars: 5,
  },
  {
    name: "Mike T.",
    role: "General Contractor, NC",
    headline: "Stopped discounting and doubled my average project size.",
    quote: "My typical jobs jumped from $35K to $78K. Clients stopped negotiating line items.",
    stars: 5,
  },
];

const coverMockups = [
  { src: coverDealMaking, alt: "Deal Making Dominance" },
  { src: cover15Questions, alt: "15 High-Ticket Sales Questions" },
  { src: cover5Ways, alt: "5 Ways Contractors Destroy Authority" },
  { src: coverFieldSheet, alt: "Sales Call Field Sheet" },
];

export default function Enroll() {
  const { startCheckout, loading: checkoutLoading } = useCheckout();
  const [includeProposalKit, setIncludeProposalKit] = useState(false);

  const handleBuyNow = () => {
    startCheckout(undefined, includeProposalKit);
  };

  const totalPrice = includeProposalKit ? 344 : 297;

  return (
    <div className="min-h-screen bg-background">
      {/* Minimal nav */}
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/30">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <img src={alpLogo} alt="ALP" className="h-8 w-8" />
            <span className="font-display text-sm font-bold text-foreground">Sales</span>
          </div>
          <Button
            size="sm"
            className="glow-sm font-semibold"
            onClick={handleBuyNow}
            disabled={checkoutLoading}
          >
            <DollarSign className="h-3.5 w-3.5" />
            {checkoutLoading ? "Loading…" : `Buy Now — $${totalPrice}`}
          </Button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative py-16 lg:py-24">
        <div className="absolute inset-0">
          <img src={marshallSpeaking} alt="" className="h-full w-full object-cover object-top opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background" />
        </div>
        <div className="relative z-10 mx-auto max-w-3xl px-4 text-center">
          <motion.span custom={0} initial="hidden" animate="visible" variants={fadeUp} className="text-xs font-semibold uppercase tracking-widest text-primary">
            High-Ticket Outdoor Living Sales Training
          </motion.span>
          <motion.h1 custom={1} initial="hidden" animate="visible" variants={fadeUp} className="mt-4 font-display text-4xl font-extrabold leading-tight text-foreground md:text-5xl lg:text-6xl">
            How Contractors Close $100K+ Outdoor Living Projects <span className="text-gradient">Without Competing on Price</span>
          </motion.h1>
          <motion.p custom={2} initial="hidden" animate="visible" variants={fadeUp} className="mt-3 text-sm font-semibold uppercase tracking-widest text-primary/80">
            The exact framework used to close over $2.5B in outdoor living projects.
          </motion.p>
          <motion.p custom={2.5} initial="hidden" animate="visible" variants={fadeUp} className="mt-3 text-lg text-muted-foreground">
            The complete sales system for outdoor living contractors who want homeowners to say yes.
          </motion.p>
          <motion.div custom={3} initial="hidden" animate="visible" variants={fadeUp} className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Button size="lg" className="w-full sm:w-auto gap-2 px-8 text-base font-bold glow-md" onClick={handleBuyNow} disabled={checkoutLoading}>
              <DollarSign className="h-4 w-4" />
              <span className="sm:hidden">{checkoutLoading ? "Loading…" : `Get Instant Access — $${totalPrice}`}</span>
              <span className="hidden sm:inline">{checkoutLoading ? "Loading…" : `Start Closing High-Ticket Projects Today — $${totalPrice}`}</span>
            </Button>
            <Link to={`/course/${DEMO_COURSE_ID}`}>
              <Button variant="outline" size="lg" className="w-full sm:w-auto gap-2 px-8 text-base">
                <Play className="h-4 w-4" /> Watch Free Preview
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── DECISION LADDER ── */}
      <motion.section
        className="border-t border-border/30 py-16 lg:py-24"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={sectionVariants}
      >
        <div className="mx-auto max-w-3xl px-4">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">The Framework</span>
            <h2 className="mt-3 font-display text-3xl font-bold text-foreground">The ALP Decision Ladder™</h2>
            <p className="mt-4 text-muted-foreground">Every homeowner decision follows a predictable psychological sequence. When one step becomes unstable, objections appear.</p>
          </div>
          <motion.div
            className="mt-12 space-y-0"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            variants={staggerContainer}
          >
            {ladderSteps.map((step, i) => (
              <motion.div key={step.title} className="relative flex items-stretch" variants={staggerItem}>
                <div className="flex flex-col items-center mr-5 sm:mr-8">
                  <div className="w-3 h-3 rounded-full bg-primary border-2 border-primary shadow-[0_0_12px_hsl(38_92%_60%/0.4)] shrink-0 mt-6" />
                  {i < ladderSteps.length - 1 && <div className="w-0.5 flex-1 bg-gradient-to-b from-primary/60 to-primary/20" />}
                </div>
                <div className={`pb-6 ${i === 0 ? "pt-4" : "pt-2"}`}>
                  <div className="flex items-center gap-3">
                    <span className="font-display text-xs font-bold uppercase tracking-widest text-primary/50">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="font-display text-lg font-bold text-foreground">{step.title}</h3>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground pl-8 sm:pl-9">{step.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* ── COMPARISON ── */}
      <motion.section
        className="border-t border-border/30 bg-card/50 py-16"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={sectionVariants}
      >
        <div className="mx-auto max-w-4xl px-4 grid gap-6 md:grid-cols-2">
          <motion.div className="rounded-xl border border-border bg-card p-6" variants={staggerItem}>
            <h3 className="font-display text-base font-bold text-muted-foreground mb-4">Typical Contractor Sales Process</h3>
            <ul className="space-y-3">
              {["Show up unprepared", "Answer homeowner questions", "Drop a price", "Chase the deal"].map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-muted-foreground">
                  <X className="h-4 w-4 text-destructive/60 shrink-0" /> {item}
                </li>
              ))}
            </ul>
          </motion.div>
          <motion.div className="rounded-xl border border-primary/30 bg-card p-6 glow-sm" variants={staggerItem}>
            <h3 className="font-display text-base font-bold text-primary mb-4">The ALP Sales Method</h3>
            <ul className="space-y-3">
              {["Control the meeting structure", "Diagnose the real problem", "Anchor the investment window", "Stabilize every decision in the ladder"].map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-foreground">
                  <Check className="h-4 w-4 text-primary shrink-0" /> {item}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </motion.section>

      {/* ── BENEFITS ── */}
      <motion.section
        className="border-t border-border/30 py-16 lg:py-24"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={sectionVariants}
      >
        <div className="mx-auto max-w-5xl px-4">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">What You'll Gain</span>
            <h2 className="mt-3 font-display text-3xl font-bold text-foreground">Built for Contractors Who Want More</h2>
          </div>
          <motion.div
            className="mt-12 grid gap-6 sm:grid-cols-2"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            variants={staggerContainer}
          >
            {benefits.map((b) => (
              <motion.div key={b.title} className="rounded-xl border border-border bg-card p-6" variants={staggerItem}>
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10">
                  <b.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground">{b.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{b.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* ── TOOLKIT PREVIEW ── */}
      <motion.section
        className="border-t border-border/30 bg-card/50 py-16"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={sectionVariants}
      >
        <div className="mx-auto max-w-5xl px-4">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">Included Resources</span>
            <h2 className="mt-3 font-display text-2xl font-bold text-foreground">The ALP Sales Toolkit</h2>
            <p className="mt-3 text-sm text-muted-foreground">Scripts, frameworks, and field tools — included with your enrollment.</p>
          </div>
          <motion.div
            className="mt-10 flex justify-center gap-4 flex-wrap"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            variants={staggerContainer}
          >
            {coverMockups.map((c) => (
              <motion.img key={c.alt} src={c.src} alt={c.alt} className="h-40 w-auto rounded-lg shadow-lg border border-border/30 md:h-52" loading="lazy" variants={staggerItem} />
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* ── TESTIMONIALS ── */}
      <motion.section
        className="border-t border-border/30 py-16 lg:py-24"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={sectionVariants}
      >
        <div className="mx-auto max-w-5xl px-4">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">Results That Speak</span>
            <h2 className="mt-3 font-display text-3xl font-bold text-foreground">Contractors Are Winning</h2>
          </div>
          <motion.div
            className="mt-12 grid gap-6 md:grid-cols-3"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            variants={staggerContainer}
          >
            {testimonials.map((t) => (
              <motion.div key={t.name} className="rounded-xl border border-border bg-card p-6" variants={staggerItem}>
                <div className="mb-3 flex gap-0.5">
                  {Array.from({ length: t.stars }).map((_, j) => (
                    <Star key={j} className="h-4 w-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-sm font-bold text-foreground mb-2">"{t.headline}"</p>
                <p className="text-sm text-muted-foreground">{t.quote}</p>
                <div className="mt-4 border-t border-border pt-4">
                  <p className="text-sm font-semibold text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* ── CERTIFICATION ── */}
      <motion.section
        className="border-t border-border/30 bg-card/50 py-16"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={sectionVariants}
      >
        <div className="mx-auto max-w-3xl px-4 text-center">
          <Award className="mx-auto h-10 w-10 text-primary mb-4" />
          <h2 className="font-display text-2xl font-bold text-foreground">Become ALP Certified</h2>
          <p className="mt-2 text-muted-foreground">Complete the training and earn the designation:</p>
          <p className="mt-1 font-bold text-foreground">ALP Certified Outdoor Living Sales Professional</p>
          <div className="mt-8 mx-auto max-w-lg rounded-lg border border-primary/20 overflow-hidden glow-sm">
            <img src={certificateMockup} alt="ALP Certificate" className="w-full h-auto" loading="lazy" />
          </div>
        </div>
      </motion.section>

      {/* ── WHO THIS IS FOR ── */}
      <motion.section
        className="border-t border-border/30 py-16"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={sectionVariants}
      >
        <div className="mx-auto max-w-4xl px-4 grid gap-6 md:grid-cols-2">
          <motion.div className="rounded-xl border border-primary/30 bg-card p-6" variants={staggerItem}>
            <h3 className="font-display text-base font-bold text-primary mb-4">This Is For</h3>
            <ul className="space-y-3">
              {["Outdoor living contractors", "Pool builders", "Hardscape companies", "Landscape design/build firms", "Outdoor kitchen installers"].map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-foreground">
                  <Check className="h-4 w-4 text-primary shrink-0" /> {item}
                </li>
              ))}
            </ul>
          </motion.div>
          <motion.div className="rounded-xl border border-border bg-card p-6" variants={staggerItem}>
            <h3 className="font-display text-base font-bold text-muted-foreground mb-4">Not For</h3>
            <ul className="space-y-3">
              {["Low-bid contractors", "Companies competing on price", "DIY homeowners"].map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-muted-foreground">
                  <X className="h-4 w-4 text-destructive/60 shrink-0" /> {item}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </motion.section>

      {/* ── FINAL CTA WITH ORDER BUMP ── */}
      <motion.section
        className="border-t border-border/30 py-16 lg:py-24"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={sectionVariants}
      >
        <div className="mx-auto max-w-xl px-4 text-center">
          <h2 className="font-display text-3xl font-bold text-foreground lg:text-4xl">
            Ready to Control <span className="text-gradient">the Deal?</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            Stop hoping homeowners say yes. Start controlling the decisions that lead to commitment.
          </p>

          {/* Order bump */}
          <div className="mt-8 rounded-xl border-2 border-dashed border-primary/40 bg-primary/5 p-5 text-left">
            <div className="flex items-start gap-3">
              <Checkbox
                id="proposal-kit"
                checked={includeProposalKit}
                onCheckedChange={(checked) => setIncludeProposalKit(checked === true)}
                className="mt-0.5"
              />
              <label htmlFor="proposal-kit" className="cursor-pointer">
                <p className="text-sm font-bold text-foreground">
                  ✅ YES! Add the ALP Proposal Template Kit — <span className="text-primary">$47</span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  A set of ready-to-use proposal templates that contractors can customize. The course teaches how to sell — these are the actual documents to close. Get them now at a one-time discounted price.
                </p>
              </label>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <Button
              size="lg"
              className="w-full gap-2 text-base font-bold glow-md h-14"
              onClick={handleBuyNow}
              disabled={checkoutLoading}
            >
              <DollarSign className="h-5 w-5" />
              <span className="sm:hidden">{checkoutLoading ? "Loading…" : `Get Instant Access — $${totalPrice}`}</span>
              <span className="hidden sm:inline">{checkoutLoading ? "Loading…" : `Get Instant Access to the ALP Sales System — $${totalPrice}`}</span>
            </Button>
            {includeProposalKit && (
              <p className="text-xs text-muted-foreground">
                Course ($297) + Proposal Template Kit ($47) = <span className="font-bold text-foreground">${totalPrice}</span>
              </p>
            )}
            <p className="text-xs text-muted-foreground">Lifetime access. One-time payment. No subscriptions.</p>
            <p className="mt-2 text-xs text-muted-foreground italic">One small change in your consultation could pay for this training in a single deal.</p>
          </div>

          <Link to={`/course/${DEMO_COURSE_ID}`} className="mt-4 inline-block text-sm text-primary hover:underline">
            Watch the first lesson free →
          </Link>
        </div>
      </motion.section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 py-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <img src={alpLogo} alt="ALP" className="h-6 w-6" />
            <span className="font-display text-sm font-semibold text-foreground">ALP Sales</span>
          </div>
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} ALP Sales. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
