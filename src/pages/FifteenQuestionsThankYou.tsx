import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { CheckCircle2, Play, ArrowRight } from "lucide-react";
import alpLogo from "@/assets/ALP_LOGO_MOUNTAIN.png";
import trailerThumbnail from "@/assets/trailer-thumbnail.jpg";
import { useTrackEvent, useTrackPageView } from "@/hooks/useTrackEvent";

const DEMO_COURSE_ID = "a1b2c3d4-e5f6-7890-abcd-ef1234567890";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.5, ease: "easeOut" as const },
  }),
};

function WelcomeVideo({ onPlay }: { onPlay?: () => void }) {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="relative overflow-hidden rounded-xl" style={{ paddingTop: "56.25%" }}>
      {!isPlaying ? (
        <div
          className="absolute inset-0 cursor-pointer group"
          onClick={() => { setIsPlaying(true); onPlay?.(); }}
        >
          <img
            src={trailerThumbnail}
            alt="Marshall Wilkinson presenting The Outdoor Living Sales System"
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

export default function FifteenQuestionsThankYou() {
  const track = useTrackEvent();
  useTrackPageView("thank_you_15q");

  return (
    <div className="min-h-screen bg-background">
      {/* Minimal top bar */}
      <div className="flex h-14 items-center justify-center border-b border-border/30">
        <img src={alpLogo} alt="ALP" className="h-8 w-8 opacity-60" />
      </div>

      <div className="mx-auto max-w-2xl px-4 py-12 md:py-20">
        {/* Confirmation */}
        <motion.div
          custom={0}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mb-10 text-center"
        >
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <CheckCircle2 className="h-8 w-8 text-primary" />
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground md:text-4xl">
            You're In.
          </h1>
          <p className="mt-3 text-base text-muted-foreground md:text-lg">
            The <span className="font-medium text-foreground">15 High-Ticket Sales Questions</span> guide
            is on its way to your inbox. Check your email in the next few minutes.
          </p>
          <a
            href="/resources/ALP_15_Sales_Questions_v2.pdf"
            download="ALP_15_Sales_Questions.pdf"
            className="mt-4 inline-block"
            onClick={() => track("click_download_15q")}
          >
            <Button variant="outline" size="sm" className="text-sm">
              Download Now
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </a>
        </motion.div>

        {/* Authority reminder + Video section */}
        <motion.div
          custom={1}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
        >
          <p className="mb-2 text-center text-sm font-medium uppercase tracking-wider text-primary">
            While you wait — watch this
          </p>
          <p className="mb-1 text-center text-sm text-foreground/90 font-medium">
            This is the exact sales framework used to close $2.5B+ in construction projects.
          </p>
          <p className="mb-5 text-center text-xs text-muted-foreground/70">
            Marshall Wilkinson has trained over 1,000 contractors nationwide using this system.
          </p>
          <WelcomeVideo onPlay={() => track("play_trailer_video", { source: "thank_you_15q" })} />
          <p className="mt-2 text-center text-xs text-muted-foreground/60">
            (3-minute preview)
          </p>
        </motion.div>

        {/* CTA */}
        <motion.div
          custom={2}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mt-14 text-center"
        >
          <p className="mb-2 text-foreground/90 font-medium">
            Watch how $100K+ outdoor living projects are actually closed.
          </p>
          <p className="mb-5 text-sm text-muted-foreground">
            Watch the first module of the training below.
          </p>
          <Link to={`/course/${DEMO_COURSE_ID}`} onClick={() => track("click_free_preview", { source: "thank_you_15q" })}>
            <Button size="lg" className="glow-md text-base font-semibold">
              Watch the Free Preview
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>

          {/* Preview bullets */}
          <div className="mt-8 mx-auto max-w-sm text-left">
            <p className="mb-3 text-sm font-semibold text-foreground">
              What you'll see in the preview:
            </p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-primary">•</span>
                How professionals diagnose homeowner pain
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-primary">•</span>
                The discovery process that replaces price objections
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-primary">•</span>
                Why most contractors lose the deal in the first 10 minutes
              </li>
            </ul>
            <p className="mt-4 text-sm italic text-muted-foreground">
              This preview alone will change how you run your next consultation.
            </p>
          </div>

          {/* Soft CTA for immediate buyers */}
          <div className="mt-12 border-t border-border/30 pt-10">
            <p className="text-sm text-muted-foreground">
              Already serious about mastering the system?
            </p>
            <p className="mt-1 text-xs text-muted-foreground/70">
              Some professionals skip the preview and go straight to the full training.
            </p>
            <Link to="/enroll" className="mt-4 inline-block" onClick={() => track("click_enroll", { source: "thank_you_15q" })}>
              <Button variant="outline" size="sm" className="text-sm font-medium group">
                Master the Full System
                <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </Link>
            <p className="mt-3 text-xs text-muted-foreground/50 italic">
              This is the exact system used to close over $2.5B in construction projects.
            </p>
          </div>
        </motion.div>

        {/* Footer note — pushed further down */}
        <motion.p
          custom={3}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mt-24 text-center text-xs text-muted-foreground"
        >
          Didn't get the email? Check your spam folder or{" "}
          <a href="mailto:marshall@marshallwilkinson.com" className="text-primary hover:underline">
            contact us
          </a>.
        </motion.p>
      </div>
    </div>
  );
}
