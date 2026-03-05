import { useState } from "react";
import { useCheckout } from "@/hooks/useCheckout";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
  Play,
  LogIn,
  Library,
  TrendingUp,
  Target,
  DollarSign,
  Shield,
  ChevronRight,
  ChevronLeft,
  Star,
  Mountain,
  Award,
  FileText,
  BookOpen,
  Search,
  Ghost,
  ArrowUp,
  Check,
  X,
} from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";
import marshallSpeaking from "@/assets/marshall-speaking.jpg";
import alpLogo from "@/assets/ALP_LOGO_MOUNTAIN.png";
import courseCover from "@/assets/course-cover.jpg";
import trailerThumbnail from "@/assets/trailer-thumbnail.jpg";
import certificateMockup from "@/assets/certificate-mockup.png";
import { ResourceFlipbook } from "@/components/ResourceFlipbook";

import dealMakingP1 from "@/assets/resources/deal-making-p1.jpg";
import dealMakingP2 from "@/assets/resources/deal-making-p2.jpg";
import dealMakingP3 from "@/assets/resources/deal-making-p3.jpg";
import questionsP1 from "@/assets/resources/15-questions-p1.jpg";
import questionsP2 from "@/assets/resources/15-questions-p2.jpg";
import questionsP3 from "@/assets/resources/15-questions-p3.jpg";
import waysP1 from "@/assets/resources/5-ways-p1.jpg";
import waysP2 from "@/assets/resources/5-ways-p2.jpg";
import waysP3 from "@/assets/resources/5-ways-p3.jpg";
import fieldSheetP1 from "@/assets/resources/field-sheet-p1.jpg";

import coverDealMaking from "@/assets/resources/cover-deal-making.jpg";
import cover15Questions from "@/assets/resources/cover-15-questions.jpg";
import cover5Ways from "@/assets/resources/cover-5-ways.jpg";
import coverFieldSheet from "@/assets/resources/cover-field-sheet.jpg";

import { PurchasePromptModal } from "@/components/PurchasePromptModal";

const DEMO_COURSE_ID = "a1b2c3d4-e5f6-7890-abcd-ef1234567890";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.6, ease: "easeOut" as const },
  }),
};

const stats = [
  { value: "$2.5B+", label: "In Construction Sales" },
  { value: "1,000+", label: "Contractors Trained" },
  { value: "20+", label: "Years in the Industry" },
];

const dealKillers = [
  {
    number: "01",
    title: "No Authority",
    description:
      "The contractor allows the homeowner to control the meeting. Instead of leading the consultation, they react to questions and jump between topics. Authority disappears immediately.",
  },
  {
    number: "02",
    title: "Weak Discovery",
    description:
      "The contractor asks about features instead of diagnosing the real problems behind the project. Without pain, the project remains optional.",
  },
  {
    number: "03",
    title: "Price Without Context",
    description:
      "The contractor presents a number before the homeowner understands the financial landscape. Price shock becomes inevitable.",
  },
  {
    number: "04",
    title: "Negotiating Execution",
    description:
      "When the homeowner pushes back on price, the contractor starts discounting. Margins collapse and authority disappears.",
  },
  {
    number: "05",
    title: "Disappearing After The Proposal",
    description:
      "The contractor sends the proposal and waits for a response. During that silence, uncertainty grows and competitors enter the conversation.",
  },
];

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
    description:
      "Stop underbidding outdoor kitchens, pools, and hardscapes. Learn to present premium packages that clients say yes to — without flinching on price.",
  },
  {
    icon: TrendingUp,
    title: "End the Feast-or-Famine Cycle",
    description:
      "No more praying for leads in the off-season. Build a pipeline system that keeps high-ticket backyard projects closing year-round.",
  },
  {
    icon: Target,
    title: "Stop Hearing 'We Need to Think About It'",
    description:
      "Learn how to stabilize the decision before objections appear — so homeowners move forward instead of delaying.",
  },
  {
    icon: Shield,
    title: "Stop Competing on Price",
    description:
      "You're not the cheapest. Stop acting like it. Position yourself as the authority so homeowners choose you before they even hear your number.",
  },
];

const toolkitCards = [
  {
    tag: "The System",
    title: "Deal Making Dominance",
    subtitle: "High-Ticket Sales Scripts & Decision Control Word Tracks",
    description: "The professional operating manual for controlling high-ticket contractor sales conversations.",
    pages: [coverDealMaking, dealMakingP1, dealMakingP2, dealMakingP3],
  },
  {
    tag: "The Diagnostic",
    title: "15 High-Ticket Sales Questions",
    subtitle: "The Professional Discovery Framework",
    description: "Uncover the real motivations behind backyard transformation projects.",
    pages: [cover15Questions, questionsP1, questionsP2, questionsP3],
  },
  {
    tag: "The Mindset",
    title: "5 Ways Contractors Destroy Authority",
    subtitle: "Authority Protection Guide",
    description: "The most common behaviors that cause homeowners to lose confidence in a contractor.",
    pages: [cover5Ways, waysP1, waysP2, waysP3],
  },
  {
    tag: "The Field Tool",
    title: "Sales Call Field Sheet",
    subtitle: "Discovery & Decision Control Worksheet",
    description: "The on-site diagnostic sheet for structuring every sales conversation.",
    pages: [coverFieldSheet, fieldSheetP1],
  },
];

const coverMockups = [
  { src: coverDealMaking, alt: "Deal Making Dominance", rotate: -6 },
  { src: cover15Questions, alt: "15 High-Ticket Sales Questions", rotate: -2 },
  { src: cover5Ways, alt: "5 Ways Contractors Destroy Authority", rotate: 2 },
  { src: coverFieldSheet, alt: "Sales Call Field Sheet", rotate: 6 },
];

const testimonials = [
  {
    name: "Jake R.",
    role: "Outdoor Living Contractor, FL",
    headline: "Closed 8 out of 10 patio proposals in my first month.",
    quote:
      "Before ALP, I was hovering around a 30% close rate. After implementing the system, my confidence changed — and so did my results.",
    stars: 5,
  },
  {
    name: "Chris D.",
    role: "Hardscape Company Owner, TX",
    headline: "Scaled from $800K to $2.1M in one season.",
    quote:
      "This isn't theory. Marshall teaches exactly what to say, how to position value, and when to apply pressure.",
    stars: 5,
  },
  {
    name: "Mike T.",
    role: "General Contractor, NC",
    headline: "Stopped discounting and doubled my average project size.",
    quote:
      "My typical jobs jumped from $35K to $78K. Clients stopped negotiating line items.",
    stars: 5,
  },
];

function TrailerPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div style={{ position: "relative", paddingTop: "56.25%" }}>
      {!isPlaying ? (
        <div
          className="absolute inset-0 cursor-pointer group"
          onClick={() => setIsPlaying(true)}
        >
          <img
            src={trailerThumbnail}
            alt="Course trailer thumbnail"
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
          src="https://iframe.cloudflarestream.com/4b5427aae37bacf10f0c31f235869f76?autoplay=true"
          loading="lazy"
          style={{ border: "none", position: "absolute", top: 0, left: 0, height: "100%", width: "100%" }}
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
          allowFullScreen
        />
      )}
    </div>
  );
}

export default function Index() {
  const { user } = useAuth();
  const { startCheckout, loading: checkoutLoading } = useCheckout();
  const [purchaseModalOpen, setPurchaseModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/60 backdrop-blur-xl border-b border-border/50">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <img src={alpLogo} alt="ALP" className="h-9 w-9" />
            <span className="font-display text-lg font-bold tracking-tight text-foreground">
              Sales
            </span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <Link to="/library">
                <Button variant="ghost" size="sm" className="gap-2 text-sm">
                  <Library className="h-4 w-4" />
                  <span className="hidden sm:inline">My Library</span>
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm" className="gap-1.5 sm:gap-2 text-xs sm:text-sm px-2 sm:px-3">
                    <LogIn className="h-4 w-4" />
                    <span className="hidden xs:inline">Sign In</span>
                  </Button>
                </Link>
                <Link to={`/course/${DEMO_COURSE_ID}`}>
                  <Button size="sm" className="font-semibold text-xs sm:text-sm glow-sm px-3 sm:px-4">
                    <span className="hidden sm:inline">Watch Free Preview</span>
                    <span className="sm:hidden">Preview</span>
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ══════════════════════════════════════════════
          1. HERO
      ══════════════════════════════════════════════ */}
      <section className="relative flex min-h-screen items-center pt-16">
        <div className="absolute inset-0">
          <img
            src={marshallSpeaking}
            alt="Marshall Wilkinson speaking at a conference"
            className="h-full w-full object-cover object-top"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/40 lg:to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-transparent to-background" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 lg:px-8 lg:py-32">
          <motion.div
            initial="hidden"
            animate="visible"
            className="max-w-2xl space-y-6"
          >
            <motion.div variants={fadeUp} custom={0} className="flex flex-col gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary w-fit">
                <Mountain className="h-3.5 w-3.5" />
                An ALP Training
              </span>
              <span className="text-sm font-medium tracking-wide text-primary/80">
                High-Ticket Outdoor Living Sales Training
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              custom={1}
              className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-6xl"
            >
              Deal Making
              <br />
              <span className="text-gradient">Dominance</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              custom={2}
              className="max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl"
            >
              The high-ticket sales system for outdoor living contractors who want to{" "}
              <span className="font-semibold text-foreground">
                control the decisions
              </span>{" "}
              that lead homeowners to say yes.
            </motion.p>

            <motion.p
              variants={fadeUp}
              custom={2.5}
              className="max-w-xl text-base leading-relaxed text-muted-foreground"
            >
              Close larger patio, pool, and backyard projects without discounting, chasing, or losing authority.
            </motion.p>

            <motion.div
              variants={fadeUp}
              custom={3}
              className="flex flex-col gap-3 pt-4 sm:flex-row sm:gap-4"
            >
              <Button
                size="lg"
                className="w-full sm:w-auto gap-2 px-8 text-base font-bold glow-md"
                onClick={() => startCheckout()}
                disabled={checkoutLoading}
              >
                <DollarSign className="h-4 w-4" />
                {checkoutLoading ? "Loading…" : "Buy Now — $297"}
              </Button>
              <Link to={`/course/${DEMO_COURSE_ID}`} className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto gap-2 px-8 text-base"
                >
                  <Play className="h-4 w-4" />
                  Watch Free Preview
                </Button>
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              variants={fadeUp}
              custom={4}
              className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-border/50 pt-10"
            >
              {stats.map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-2xl font-bold text-primary sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                    {stat.label}
                  </p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          2. WHY CONTRACTORS LOSE DEALS
      ══════════════════════════════════════════════ */}
      <section id="problem" className="border-t border-border/30 bg-card/50 py-20 lg:py-28">
        <div className="mx-auto max-w-5xl px-4 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">
              The Real Problem
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-foreground lg:text-4xl">
              Why Most Contractors Lose Deals
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground leading-relaxed">
              It's usually not the price. It's the process. Most contractors arrive, answer questions, quote a number, and hope the homeowner says yes. There is no structure. No process. No control over the decisions the homeowner must make before committing.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dealKillers.map((item, i) => (
              <motion.div
                key={item.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                className="rounded-xl border border-border bg-card p-6"
              >
                <span className="font-display text-2xl font-bold text-primary/30">{item.number}</span>
                <h3 className="mt-2 font-display text-base font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="mt-12 text-center"
          >
            <p className="font-display text-2xl font-bold text-foreground sm:text-3xl">
              Sales is not persuasion.
            </p>
            <p className="font-display text-2xl font-bold sm:text-3xl mt-2">
              <span className="text-gradient">Sales is the control of the next decision.</span>
            </p>
            <p className="mt-4 text-muted-foreground text-sm">
              That's what the ALP Decision Ladder teaches.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          3. ALP DECISION LADDER
      ══════════════════════════════════════════════ */}
      <section className="border-t border-border/30 py-20 lg:py-28">
        <div className="mx-auto max-w-4xl px-4 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">
              The Framework
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-foreground lg:text-4xl">
              The ALP Decision Ladder™
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground leading-relaxed">
              Every high-ticket homeowner decision follows a sequence. When one step becomes unstable, objections appear.
            </p>
          </motion.div>

          {/* Ladder Priming */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="mt-10 text-center text-muted-foreground leading-relaxed max-w-2xl mx-auto"
          >
            Every homeowner decision follows a predictable psychological sequence. When one step becomes unstable, objections appear.
          </motion.p>

          {/* Ladder Visual */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.7 }}
            className="mt-14 relative"
           >
            {/* Arrow indicator at top pointing down */}
            <div className="absolute left-[5px] top-0 -translate-y-6">
              <ArrowUp className="h-5 w-5 text-primary rotate-180" />
            </div>

            <div className="space-y-0">
              {ladderSteps.map((step, i) => (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.1, duration: 0.4 }}
                  className="relative flex items-stretch"
                >
                  {/* Gold line + dot */}
                  <div className="flex flex-col items-center mr-5 sm:mr-8">
                    <div className="w-3 h-3 rounded-full bg-primary border-2 border-primary shadow-[0_0_12px_hsl(38_92%_60%/0.4)] shrink-0 mt-6" />
                    {i < ladderSteps.length - 1 && (
                      <div className="w-0.5 flex-1 bg-gradient-to-b from-primary/60 to-primary/20" />
                    )}
                  </div>
                  {/* Content */}
                  <div className={`pb-6 ${i === 0 ? "pt-4" : "pt-2"}`}>
                    <div className="flex items-center gap-3">
                      <span className="font-display text-xs font-bold uppercase tracking-widest text-primary/50">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <h3 className="font-display text-lg font-bold text-foreground sm:text-xl">
                        {step.title}
                      </h3>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground pl-8 sm:pl-9">
                      {step.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Copy under ladder */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-14 max-w-2xl mx-auto space-y-4"
          >
            <p className="text-foreground font-medium leading-relaxed">
              High-ticket sales rarely fail because of price.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              They fail because a decision earlier in the process was never stabilized. A homeowner who objects to price usually never experienced proper investment alignment. A homeowner who wants more bids usually never felt enough authority.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              The ALP Sales Method teaches contractors how to stabilize every step in this sequence, so the{" "}
              <span className="text-foreground font-medium">final commitment becomes the natural conclusion</span>.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          3.5. COMPARISON BLOCK
      ══════════════════════════════════════════════ */}
      <section className="border-t border-border/30 bg-card/50 py-16 lg:py-20">
        <div className="mx-auto max-w-4xl px-4 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="grid gap-6 md:grid-cols-2"
          >
            {/* What contractors usually do */}
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-display text-base font-bold text-muted-foreground mb-4">
                Typical Contractor Sales Process
              </h3>
              <ul className="space-y-3">
                {[
                  "Show up",
                  "Answer questions",
                  "Quote a number",
                  "Hope for a yes",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-muted-foreground">
                    <X className="h-4 w-4 text-destructive/60 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            {/* What ALP contractors do */}
            <div className="rounded-xl border border-primary/30 bg-card p-6 glow-sm">
              <h3 className="font-display text-base font-bold text-primary mb-4">
                The ALP Sales Method
              </h3>
              <ul className="space-y-3">
                {[
                  "Control the meeting structure",
                  "Diagnose the real problem",
                  "Anchor the investment window",
                  "Stabilize every decision in the ladder",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-foreground">
                    <Check className="h-4 w-4 text-primary shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          3.6. WHAT'S INCLUDED — VISUAL RESOURCE STRIP
      ══════════════════════════════════════════════ */}
      <section className="border-t border-border/30 py-16 lg:py-20 overflow-hidden">
        <div className="mx-auto max-w-5xl px-4 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">
              Included With the Course
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold text-foreground lg:text-3xl">
              Professional Tools You'll Use on Every Job
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">
              Scripts, frameworks, and field tools — designed for outdoor living contractors who close high-ticket projects.
            </p>
          </motion.div>

          {/* Interactive cover carousel */}
          <div className="mt-12 relative" id="included-carousel">
            {/* Left arrow — hidden on small mobile */}
            <button
              onClick={() => {
                const el = document.getElementById('included-scroll');
                if (el) el.scrollBy({ left: -280, behavior: 'smooth' });
              }}
              className="hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full bg-card/90 backdrop-blur-sm border border-border/50 items-center justify-center text-foreground shadow-lg hover:bg-card transition-colors"
              aria-label="Scroll left"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            {/* Right arrow — hidden on small mobile */}
            <button
              onClick={() => {
                const el = document.getElementById('included-scroll');
                if (el) el.scrollBy({ left: 280, behavior: 'smooth' });
              }}
              className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full bg-card/90 backdrop-blur-sm border border-border/50 items-center justify-center text-foreground shadow-lg hover:bg-card transition-colors"
              aria-label="Scroll right"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div
              id="included-scroll"
              className="flex gap-4 sm:gap-6 overflow-x-auto pb-6 px-4 sm:px-14 snap-x snap-mandatory"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}
            >
              {coverMockups.map((cover, i) => (
                <motion.div
                  key={cover.alt}
                  className="snap-center shrink-0 flex flex-col items-center gap-3"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + i * 0.1, duration: 0.5 }}
                >
                  <div className="relative group cursor-pointer">
                    <img
                      src={cover.src}
                      alt={cover.alt}
                      className="h-[220px] sm:h-[300px] lg:h-[340px] w-auto rounded-lg shadow-[0_12px_40px_-12px_hsl(var(--glow)/0.25)] border border-border/30 object-cover transition-transform duration-300 group-hover:scale-105 group-hover:-translate-y-1"
                      loading="lazy"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground font-medium text-center max-w-[160px] sm:max-w-[180px]">
                    {cover.alt}
                  </p>
                </motion.div>
              ))}
            </div>
            {/* Scroll hint gradients */}
            <div className="pointer-events-none absolute inset-y-0 left-0 sm:left-10 w-6 sm:w-8 bg-gradient-to-r from-background to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 sm:right-10 w-6 sm:w-8 bg-gradient-to-l from-background to-transparent" />

            {/* Swipe hint */}
            <p className="text-center text-xs text-muted-foreground/60 mt-1 flex items-center justify-center gap-1.5">
              <ChevronLeft className="h-3 w-3" />
              Swipe to explore all tools
              <ChevronRight className="h-3 w-3" />
            </p>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          4. COURSE TRAILER
      ══════════════════════════════════════════════ */}
      <section className="border-t border-border/30 py-20 lg:py-28">
        <div className="mx-auto max-w-4xl px-4 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">
              See What's Inside
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-foreground lg:text-4xl">
              Course Trailer
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Get a taste of what you'll learn inside ALP Outdoor Living Sales.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="mt-10 overflow-hidden rounded-xl border border-border bg-card glow-md"
          >
            <TrailerPlayer />
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          5. BENEFITS / WHAT YOU'LL GAIN
      ══════════════════════════════════════════════ */}
      <section className="border-t border-border/30 bg-card/50 py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-4 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">
              What You'll Gain
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-foreground lg:text-4xl">
              Built for Contractors Who Want More
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              This isn't generic sales advice. Every lesson is built from
              real-world experience selling and closing high-ticket outdoor
              living projects.
            </p>
          </motion.div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2">
            {benefits.map((b, i) => (
              <motion.div
                key={b.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="group rounded-xl border border-border bg-card p-6 transition-all hover:border-primary/30 hover:glow-sm"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10">
                  <b.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground">
                  {b.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {b.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          6. FEATURED COURSE
      ══════════════════════════════════════════════ */}
      <section className="border-t border-border/30 py-20 lg:py-28">
        <div className="mx-auto max-w-4xl px-4 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">
              Featured Course
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-foreground lg:text-4xl">
              ALP Outdoor Living Sales
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              The complete system for selling outdoor living projects —
              from the first call to the signed contract. Watch the first
              module free.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="mt-10 overflow-hidden rounded-xl border border-primary/30 bg-card glow-md relative"
          >
            {/* Free Preview Banner */}
            <div className="absolute top-4 right-4 z-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/30">
                <Play className="h-3.5 w-3.5" />
                Free Preview Available
              </span>
            </div>

            <Link to={`/course/${DEMO_COURSE_ID}`} className="block aspect-video relative overflow-hidden group">
              <img src={courseCover} alt="ALP Outdoor Living Sales" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/20 backdrop-blur-sm border-2 border-primary/50 group-hover:bg-primary/30 transition-colors glow-md">
                  <Play className="h-8 w-8 text-primary" />
                </div>
              </div>
            </Link>
            <div className="p-6 sm:p-8 border-t border-primary/20">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-foreground">
                    ALP Outdoor Living Sales
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Watch the first module free — no account required. See the system before you commit.
                  </p>
                </div>
                <Link to={`/course/${DEMO_COURSE_ID}`} className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto shrink-0 gap-2 font-bold glow-md text-base px-6">
                    <Play className="h-4 w-4" />
                    Watch Free Preview
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          7. ALP SALES TOOLKIT
      ══════════════════════════════════════════════ */}
      <section className="border-t border-border/30 bg-card/50 py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-4 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">
              Included Resources
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-foreground lg:text-4xl">
              The ALP Sales Toolkit
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground leading-relaxed">
              The exact frameworks, scripts, and diagnostic tools used to close high-ticket outdoor living projects.
            </p>
          </motion.div>

          <div className="mt-14 grid gap-6 md:grid-cols-2">
            {toolkitCards.map((card, i) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.5 }}
                className="rounded-xl border border-border bg-card p-5 flex flex-col"
              >
                <div className="mb-4">
                  <ResourceFlipbook
                    pages={card.pages}
                    alt={card.title}
                    gatedAfter={card.pages.length > 1 ? card.pages.length - 1 : undefined}
                    onPurchasePrompt={() => setPurchaseModalOpen(true)}
                  />
                </div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-primary bg-primary/10 rounded-full px-3 py-1 w-fit mb-3">
                  {card.tag}
                </span>
                <h3 className="font-display text-lg font-bold text-foreground">
                  {card.title}
                </h3>
                <p className="text-xs font-semibold text-primary/70 mt-1">
                  {card.subtitle}
                </p>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  {card.description}
                </p>
              </motion.div>
            ))}
          </div>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="mt-10 text-center text-sm text-muted-foreground max-w-2xl mx-auto"
          >
            These resources form the foundation of the{" "}
            <span className="text-foreground font-medium">ALP Sales Method</span> — a structured system for controlling decisions and closing high-ticket contractor deals.
          </motion.p>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          8. ALP CERTIFICATION
      ══════════════════════════════════════════════ */}
      <section className="border-t border-border/30 py-20 lg:py-28">
        <div className="mx-auto max-w-4xl px-4 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">
              Professional Designation
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-foreground lg:text-4xl">
              Become ALP Certified
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Students who complete this training earn the designation:
            </p>
            <p className="mx-auto mt-2 text-lg font-bold text-foreground">
              ALP Certified Outdoor Living Sales Professional
            </p>
            <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
              A professional designation demonstrating mastery of the ALP Decision Ladder sales framework.
            </p>
          </motion.div>

          {/* Certificate mockup image */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="mt-12"
          >
            <div className="mx-auto max-w-3xl rounded-lg border border-primary/20 overflow-hidden glow-md">
              <img
                src={certificateMockup}
                alt="ALP Certified Outdoor Living Sales Professional certificate — dark navy background with gold accents, awarded upon course completion"
                className="w-full h-auto"
                loading="lazy"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-12 flex flex-col items-center gap-10 md:flex-row md:items-start"
          >
            {/* Content */}
            <div className="flex-1">
              <p className="text-muted-foreground leading-relaxed">
                The ALP certification demonstrates that you understand how to conduct a professional outdoor living sales consultation using the ALP Decision Ladder™ framework.
              </p>
              <p className="mt-4 text-sm font-semibold text-foreground">
                Certified students are trained to:
              </p>
              <ul className="mt-3 space-y-2.5">
                {[
                  "Control the structure of the sales meeting",
                  "Diagnose homeowner pain points",
                  "Anchor investment conversations",
                  "Stabilize decisions throughout the process",
                  "Close high-ticket outdoor living projects with authority",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Check className="h-4 w-4 text-primary shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          9. ABOUT / AUTHORITY
      ══════════════════════════════════════════════ */}
      <section id="about" className="relative border-t border-border/30 bg-card/50 py-20 lg:py-28">
        <div className="mx-auto max-w-4xl px-4 text-center lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">
              Your Instructor
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-foreground lg:text-4xl">
              Marshall Wilkinson
            </h2>
            <p className="mt-2 text-sm font-medium text-primary">
              Founder of ALP · $2.5B in Construction Sales
            </p>
            <p className="mx-auto mt-5 max-w-2xl text-muted-foreground leading-relaxed">
              Marshall Wilkinson is a second-generation construction operator who has overseen more than{" "}
              <span className="text-foreground font-medium">$2.5 billion in projects and settlements</span>{" "}
              throughout his career.
            </p>
            <p className="mx-auto mt-6 max-w-2xl font-display text-xl font-bold text-foreground leading-relaxed sm:text-2xl">
              He didn't build his companies by discounting.<br />
              He built them by controlling the conversation.
            </p>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground leading-relaxed">
              After decades inside high-stakes construction negotiations, Marshall created the ALP system to teach outdoor living contractors how to close high-ticket backyard projects — without competing on price.
            </p>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground leading-relaxed">
              No gimmicks. No scripts that feel fake.<br />
              Just a structured, repeatable sales process designed for contractors who want to win bigger jobs and lead their market.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          10. TESTIMONIALS
      ══════════════════════════════════════════════ */}
      <section className="border-t border-border/30 py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-4 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">
              Results That Speak
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-foreground lg:text-4xl">
              Contractors Are Winning
            </h2>
          </motion.div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="rounded-xl border border-border bg-card p-6"
              >
                <div className="mb-3 flex gap-0.5">
                  {Array.from({ length: t.stars }).map((_, j) => (
                    <Star
                      key={j}
                      className="h-4 w-4 fill-primary text-primary"
                    />
                  ))}
                </div>
                <p className="text-sm font-bold leading-relaxed text-foreground mb-2">
                  "{t.headline}"
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {t.quote}
                </p>
                <div className="mt-4 border-t border-border pt-4">
                  <p className="text-sm font-semibold text-foreground">
                    {t.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          11. FINAL CTA
      ══════════════════════════════════════════════ */}
      <section className="relative border-t border-border/30 py-20 lg:py-28">
        <div className="absolute inset-0 opacity-30">
          <img
            src={heroBg}
            alt=""
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/90 to-background" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative z-10 mx-auto max-w-2xl px-4 text-center"
        >
          <h2 className="font-display text-3xl font-bold text-foreground lg:text-5xl">
            Ready to Control
            <br />
            <span className="text-gradient">the Deal?</span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-lg text-muted-foreground">
            Stop hoping homeowners say yes. Learn how to control the decisions that lead to commitment.
          </p>
          <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground">
            Deal Making Dominance teaches the structured system behind high-ticket outdoor living sales.
          </p>

          <ul className="mt-8 inline-flex flex-col gap-2.5 text-left">
            {[
              "Diagnose the real problem",
              "Anchor investment conversations",
              "Stabilize homeowner decisions",
              "Close premium backyard projects with authority",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-foreground">
                <Check className="h-4 w-4 text-primary shrink-0" />
                {item}
              </li>
            ))}
          </ul>

          <p className="mt-6 text-sm text-muted-foreground">
            Watch the first lesson free.
          </p>

          <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-center sm:gap-4">
            <Button
              size="lg"
              className="w-full sm:w-auto gap-2 px-8 text-base font-bold glow-md"
              onClick={() => startCheckout()}
              disabled={checkoutLoading}
            >
              <DollarSign className="h-4 w-4" />
              {checkoutLoading ? "Loading…" : "Buy Now — $297"}
            </Button>
            <Link to={`/course/${DEMO_COURSE_ID}`} className="w-full sm:w-auto">
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto gap-2 px-8 text-base"
              >
                <Play className="h-4 w-4" />
                Watch Free Preview
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 text-center sm:flex-row sm:justify-between sm:text-left">
          <div className="flex items-center gap-2">
            <img src={alpLogo} alt="ALP" className="h-6 w-6" />
            <span className="font-display text-sm font-semibold text-foreground">
              ALP Sales
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} ALP Sales. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Purchase prompt modal */}
      <PurchasePromptModal open={purchaseModalOpen} onOpenChange={setPurchaseModalOpen} />
    </div>
  );
}
