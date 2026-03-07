import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { BookOpen, Play, LogOut, UserCircle, ShieldCheck, Award, FileText } from "lucide-react";
import courseCover from "@/assets/course-cover.jpg";
import { OrderBumpModal } from "@/components/OrderBumpModal";

export default function Library() {
  const { user, signOut } = useAuth();
  const [orderBumpOpen, setOrderBumpOpen] = useState(false);
  // Fetch profile for greeting
  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("user_id", user!.id)
        .single();
      return data;
    },
    enabled: !!user,
  });

  const firstName = profile?.full_name?.split(" ")[0] || "";

  // Fetch purchased courses
  const { data: purchases = [] } = useQuery({
    queryKey: ["purchases", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_purchases")
        .select("*, courses(*)")
        .eq("user_id", user!.id);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  // Fetch all published courses (to show available ones)
  const { data: allCourses = [] } = useQuery({
    queryKey: ["all-courses"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .eq("is_published", true);
      if (error) throw error;
      return data;
    },
  });

  // Fetch progress for all courses
  const { data: progressData = [] } = useQuery({
    queryKey: ["all-progress", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("lesson_progress")
        .select("*")
        .eq("user_id", user!.id);
      return data || [];
    },
    enabled: !!user,
  });

  // Fetch lesson counts per course
  const { data: lessonCounts = {} } = useQuery({
    queryKey: ["lesson-counts"],
    queryFn: async () => {
      const { data } = await supabase.from("lessons").select("course_id");
      const counts: Record<string, number> = {};
      data?.forEach((l) => {
        counts[l.course_id] = (counts[l.course_id] || 0) + 1;
      });
      return counts;
    },
  });

  const purchasedCourseIds = new Set(purchases.map((p) => p.course_id));

  const getProgress = (courseId: string) => {
    const total = lessonCounts[courseId] || 0;
    if (total === 0) return 0;
    const completed = progressData.filter(
      (p) => p.course_id === courseId && p.is_completed
    ).length;
    return Math.round((completed / total) * 100);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur-md lg:px-8">
        <h1 className="font-display text-lg font-bold text-foreground">My Library</h1>
        <div className="flex items-center gap-3">
          <Link
            to="/account"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <UserCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Account</span>
          </Link>
          <button
            onClick={signOut}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 lg:px-8">
        {/* Greeting */}
        <div className="mb-8">
          <h2 className="font-display text-2xl font-bold text-foreground">
            {firstName ? `Welcome back, ${firstName} 👋` : "Welcome back 👋"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Pick up where you left off.</p>
        </div>

        {/* Upsell hero for non-purchasers */}
        {purchases.length === 0 && allCourses.length > 0 && (
          <section className="mb-12">
            <div className="relative rounded-xl border border-primary/20 bg-gradient-to-br from-card via-card to-primary/5 overflow-hidden">
              <div className="flex flex-col md:flex-row">
                {/* Course image */}
                <div className="md:w-2/5 aspect-video md:aspect-auto relative overflow-hidden">
                  <img
                    src={allCourses[0].cover_image_url || courseCover}
                    alt={allCourses[0].title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-card/80 hidden md:block" />
                </div>

                {/* Content */}
                <div className="flex-1 p-6 md:p-8 flex flex-col justify-center">
                  <span className="inline-block text-xs font-semibold uppercase tracking-wider text-primary mb-2">
                    Ready to Start?
                  </span>
                  <h3 className="font-display text-xl md:text-2xl font-bold text-foreground mb-2">
                    {allCourses[0].title}
                  </h3>
                  {allCourses[0].description && (
                    <p className="text-sm text-muted-foreground mb-5 line-clamp-3">
                      {allCourses[0].description}
                    </p>
                  )}

                  <ul className="space-y-2 mb-6 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-primary flex-shrink-0" />
                      Complete ALP Decision Ladder framework
                    </li>
                    <li className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary flex-shrink-0" />
                      Professional sales toolkit &amp; field sheets
                    </li>
                    <li className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-primary flex-shrink-0" />
                      ALP Certification upon completion
                    </li>
                  </ul>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                    <Button
                      onClick={() => setOrderBumpOpen(true)}
                      className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold px-6"
                    >
                      Buy Now — $297
                    </Button>
                    <Link to={`/course/${allCourses[0].id}`}>
                      <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
                        <Play className="h-3 w-3" />
                        Watch Free Preview
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Purchased courses */}
        {purchases.length > 0 && (
          <section className="mb-12">
            <h2 className="font-display text-xl font-semibold text-foreground mb-5">
              Your Courses
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {purchases.map((purchase) => {
                const course = purchase.courses as any;
                if (!course) return null;
                const progress = getProgress(course.id);
                return (
                  <Link
                    key={course.id}
                    to={`/course/${course.id}`}
                    className="group rounded-lg border border-border bg-card overflow-hidden hover:border-primary/30 transition-all hover:glow-sm"
                  >
                    {/* Cover image */}
                    <div className="aspect-video relative overflow-hidden">
                      <img src={course.cover_image_url || courseCover} alt={course.title} className="h-full w-full object-cover" />
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                        <Play className="h-10 w-10 text-white opacity-60 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-display font-semibold text-foreground text-sm">
                        {course.title}
                      </h3>
                      <div className="mt-3 flex items-center gap-2">
                        <Progress value={progress} className="h-1.5 flex-1" />
                        <span className="text-xs text-muted-foreground">{progress}%</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-3 w-full gap-2 text-xs text-primary"
                      >
                        <Play className="h-3 w-3" />
                        {progress > 0 ? "Continue Learning" : "Start Course"}
                      </Button>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Available courses */}
        <section>
          <h2 className="font-display text-xl font-semibold text-foreground mb-5">
            {purchases.length > 0 ? "Explore More" : "Available Courses"}
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {allCourses
              .filter((c) => !purchasedCourseIds.has(c.id))
              .map((course) => (
                <Link
                  key={course.id}
                  to={`/course/${course.id}`}
                  className="group rounded-lg border border-border bg-card overflow-hidden hover:border-primary/30 transition-all hover:glow-sm"
                >
                  <div className="aspect-video relative overflow-hidden">
                    <img src={course.cover_image_url || courseCover} alt={course.title} className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                      <BookOpen className="h-10 w-10 text-white opacity-40 group-hover:opacity-70 transition-opacity" />
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-display font-semibold text-foreground text-sm">
                      {course.title}
                    </h3>
                    {course.description && (
                      <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                        {course.description}
                      </p>
                    )}
                    <Button variant="secondary" size="sm" className="mt-3 w-full gap-2 text-xs text-primary">
                      <Play className="h-3 w-3" />
                      Start Course
                    </Button>
                  </div>
                </Link>
              ))}
          </div>

          {allCourses.length === 0 && purchases.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">No courses available yet</p>
            </div>
          )}
        </section>
      </main>
      <OrderBumpModal open={orderBumpOpen} onOpenChange={setOrderBumpOpen} email={user?.email} />
    </div>
  );
}
