import { useState } from "react";
import { Link } from "react-router-dom";
import { Stream } from "@cloudflare/stream-react";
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
  Star,
  Mountain,
} from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";
import marshallSpeaking from "@/assets/marshall-speaking.jpg";
import alpLogo from "@/assets/ALP_LOGO_MOUNTAIN.png";
import courseCover from "@/assets/course-cover.jpg";
import trailerCover from "@/assets/trailer-cover.jpg";
import trailerThumbnail from "@/assets/trailer-thumbnail.jpg";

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
      "Handle every objection — from 'your price is too high' to 'we're getting other bids' — with frameworks that close on the spot.",
  },
  {
    icon: Shield,
    title: "Stop Competing on Price",
    description:
      "You're not the cheapest. Stop acting like it. Position yourself as the authority so homeowners choose you before they even hear your number.",
  },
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
          <div className="flex items-center gap-3">
            {user ? (
              <Link to="/library">
                <Button variant="ghost" size="sm" className="gap-2 text-sm">
                  <Library className="h-4 w-4" />
                  My Library
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm" className="gap-2 text-sm">
                    <LogIn className="h-4 w-4" />
                    Sign In
                  </Button>
                </Link>
                <Link to={`/course/${DEMO_COURSE_ID}`}>
                  <Button size="sm" className="font-semibold text-sm glow-sm">
                    Watch Free Preview
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative flex min-h-screen items-center pt-16">
        {/* Background — Marshall speaking photo */}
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
            <motion.div variants={fadeUp} custom={0}>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
                <Mountain className="h-3.5 w-3.5" />
                Altitude · Logic · Pressure
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              custom={1}
              className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-6xl"
            >
              Outdoor Living Contractors:
              <br />
              <span className="text-gradient">Close Bigger Deals</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              custom={2}
              className="max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl"
            >
              The sales system built for contractors selling outdoor kitchens,
              patios, pools, and high-ticket backyard transformations — by
              someone who's closed over{" "}
              <span className="font-semibold text-foreground">
                $2.5 billion in deals
              </span>
              . Stop underbidding, stop losing to cheaper competitors, and start
              closing at the prices your craftsmanship deserves.
            </motion.p>

            <motion.div
              variants={fadeUp}
              custom={3}
              className="flex flex-col gap-4 pt-4 sm:flex-row"
            >
              <Link to={`/course/${DEMO_COURSE_ID}`}>
                <Button
                  size="lg"
                  className="gap-2 px-8 text-base font-bold glow-md"
                >
                  <Play className="h-4 w-4" />
                  Watch Free Preview
                </Button>
              </Link>
              <a href="#about" className="group">
                <Button
                  variant="ghost"
                  size="lg"
                  className="gap-2 text-base text-muted-foreground"
                >
                  Learn More
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </a>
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

      {/* About / Authority Section */}
      <section id="about" className="relative border-t border-border/30 py-20 lg:py-28">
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
            <p className="mx-auto mt-4 max-w-2xl text-foreground font-medium leading-relaxed">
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

      {/* Why Contractors Struggle Section */}
      <section className="border-t border-border/30 bg-card/50 py-20 lg:py-28">
        <div className="mx-auto max-w-4xl px-4 lg:px-8">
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
              Why Great Contractors Lose Deals
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              You build world-class outdoor spaces. But building and selling are two different skills.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {[
              {
                number: "01",
                title: "You're a craftsman, not a closer",
                description: "You got into this business because you love the work — not because you love selling. So every sales call feels like a fight you didn't train for.",
              },
              {
                number: "02",
                title: "You undercharge because you think price wins jobs",
                description: "You shave margins on outdoor kitchens and patios because you're afraid of losing the bid. Meanwhile, worse contractors charge more and stay booked.",
              },
              {
                number: "03",
                title: "You discount instead of reframing value",
                description: "When a homeowner pushes back on a $120K backyard transformation, you drop the price instead of showing them why it's worth every dollar.",
              },
              {
                number: "04",
                title: "You avoid confrontation in negotiations",
                description: "You let clients control the conversation, negotiate line items, and 'think about it' — because you'd rather keep the peace than close the deal.",
              },
            ].map((item, i) => (
              <motion.div
                key={item.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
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

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="mt-10 text-center text-lg font-medium text-foreground"
          >
            ALP fixes all of it.{" "}
            <span className="text-muted-foreground">Not with theory — with a system.</span>
          </motion.p>
        </div>
      </section>

      {/* Course Trailer Section */}
      <section className="border-t border-border/30 bg-card/50 py-20 lg:py-28">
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

      {/* Benefits Section */}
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

      {/* Featured Course */}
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
            className="mt-10 overflow-hidden rounded-xl border border-border bg-card glow-sm"
          >
            <Link to={`/course/${DEMO_COURSE_ID}`} className="block aspect-video relative overflow-hidden group">
              <img src={courseCover} alt="ALP Outdoor Living Sales" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm border border-white/30 group-hover:bg-white/30 transition-colors">
                  <Play className="h-8 w-8 text-white" />
                </div>
              </div>
            </Link>
            <div className="p-6 sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-display text-xl font-bold text-foreground">
                    ALP Outdoor Living Sales
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Master the complete sales cycle for high-ticket outdoor
                    living projects
                  </p>
                </div>
                <Link to={`/course/${DEMO_COURSE_ID}`}>
                  <Button className="shrink-0 gap-2 font-bold glow-sm">
                    <Play className="h-4 w-4" />
                    Start Free Preview
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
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

      {/* Final CTA */}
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
            Stop Competing on Price.
            <br />
            <span className="text-gradient">Start Closing Like a Market Leader.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-lg text-muted-foreground">
            Hundreds of outdoor living contractors have used ALP to stop
            underbidding, eliminate objections, and build businesses their
            competitors envy.
          </p>
          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link to={`/course/${DEMO_COURSE_ID}`}>
              <Button
                size="lg"
                className="gap-2 px-8 text-base font-bold glow-md"
              >
                <Play className="h-4 w-4" />
                Start Free Preview
              </Button>
            </Link>
            {!user && (
              <Link to="/signup">
                <Button
                  variant="outline"
                  size="lg"
                  className="gap-2 text-base"
                >
                  Create Free Account
                </Button>
              </Link>
            )}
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
    </div>
  );
}
