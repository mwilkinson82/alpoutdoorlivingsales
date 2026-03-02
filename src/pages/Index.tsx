import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { Play, LogIn, Library } from "lucide-react";

const DEMO_COURSE_ID = "a1b2c3d4-e5f6-7890-abcd-ef1234567890";

export default function Index() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="max-w-lg text-center animate-fade-in">
        <h1 className="font-display text-4xl font-bold tracking-tight text-foreground lg:text-5xl">
          Learn from the <span className="text-gradient">best</span>
        </h1>
        <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
          Premium courses designed to take your skills to the next level.
          Watch a free preview — no account needed.
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link to={`/course/${DEMO_COURSE_ID}`}>
            <Button size="lg" className="gap-2 font-semibold glow-sm text-base px-6">
              <Play className="h-4 w-4" />
              Watch Free Preview
            </Button>
          </Link>
          {user ? (
            <Link to="/library">
              <Button variant="secondary" size="lg" className="gap-2 text-base px-6">
                <Library className="h-4 w-4" />
                My Library
              </Button>
            </Link>
          ) : (
            <Link to="/login">
              <Button variant="secondary" size="lg" className="gap-2 text-base px-6">
                <LogIn className="h-4 w-4" />
                Sign In
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
