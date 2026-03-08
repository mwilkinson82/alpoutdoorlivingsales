import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTrackPageView } from "@/hooks/useTrackEvent";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { VideoPlayer } from "@/components/VideoPlayer";
import { LessonList } from "@/components/LessonList";
import { useCheckout } from "@/hooks/useCheckout";
import { OrderBumpModal } from "@/components/OrderBumpModal";
import { UpsellSidebar } from "@/components/UpsellSidebar";
import { CertificateSection } from "@/components/CertificateSection";
import { LessonContent } from "@/components/LessonContent";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Library,
  LogIn,
  Menu,
  X,
} from "lucide-react";

export default function CoursePlayer() {
  const { courseId, lessonId } = useParams();
  useTrackPageView("course_player", { courseId });
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orderBumpOpen, setOrderBumpOpen] = useState(false);
  const { startCheckout, loading: checkoutLoading } = useCheckout();

  // Fetch course
  const { data: course } = useQuery({
    queryKey: ["course", courseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .eq("id", courseId!)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!courseId,
  });

  // Fetch lessons
  const { data: lessons = [] } = useQuery({
    queryKey: ["lessons", courseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("lessons")
        .select("*")
        .eq("course_id", courseId!)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!courseId,
  });

  // Check purchase
  const { data: purchase } = useQuery({
    queryKey: ["purchase", courseId, user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("user_purchases")
        .select("*")
        .eq("course_id", courseId!)
        .eq("user_id", user!.id)
        .maybeSingle();
      return data;
    },
    enabled: !!courseId && !!user,
  });

  const hasPurchased = !!purchase;
  const hasProposalKit = !!purchase?.has_proposal_kit;

  // Fetch profile for default certificate name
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

  // Fetch progress
  const { data: progressData = [] } = useQuery({
    queryKey: ["progress", courseId, user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("lesson_progress")
        .select("*")
        .eq("course_id", courseId!)
        .eq("user_id", user!.id);
      return data || [];
    },
    enabled: !!courseId && !!user,
  });

  const completedLessonIds = useMemo(
    () => new Set(progressData.filter((p) => p.is_completed).map((p) => p.lesson_id)),
    [progressData]
  );

  const currentLesson = lessons.find((l) => l.id === lessonId) || lessons[0];
  const currentIndex = lessons.findIndex((l) => l.id === currentLesson?.id);
  const prevLesson = currentIndex > 0 ? lessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : null;

  const overallProgress = lessons.length > 0
    ? Math.round((completedLessonIds.size / lessons.length) * 100)
    : 0;

  // Navigate to first lesson if no lessonId
  useEffect(() => {
    if (lessons.length > 0 && !lessonId) {
      navigate(`/course/${courseId}/${lessons[0].id}`, { replace: true });
    }
  }, [lessons, lessonId, courseId, navigate]);

  // Mark as complete mutation
  const markComplete = useMutation({
    mutationFn: async () => {
      if (!user || !currentLesson) return;
      const { error } = await supabase.from("lesson_progress").upsert(
        {
          user_id: user.id,
          lesson_id: currentLesson.id,
          course_id: courseId!,
          is_completed: true,
          completed_at: new Date().toISOString(),
        },
        { onConflict: "user_id,lesson_id" }
      );
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["progress", courseId] });
      toast.success("Lesson marked as complete!");
    },
  });

  const isCurrentCompleted = currentLesson ? completedLessonIds.has(currentLesson.id) : false;
  const isLocked = currentLesson ? !currentLesson.is_free_preview && !hasPurchased : true;

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Link to={user ? "/library" : "/"} className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <Library className="h-4 w-4" />
            <span className="hidden text-sm sm:inline">Library</span>
          </Link>
          <span className="text-border">/</span>
          <span className="truncate text-sm font-medium text-foreground">
            {course?.title || "Loading..."}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="text-xs text-muted-foreground">{overallProgress}% complete</span>
              <Progress value={overallProgress} className="h-1.5 w-24" />
            </div>
          ) : (
            <Link to="/login">
              <Button variant="ghost" size="sm" className="gap-2 text-xs">
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </Button>
            </Link>
          )}
          {/* Mobile sidebar toggle */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="ml-2 lg:hidden text-muted-foreground hover:text-foreground"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row">
        {/* Main content */}
        <div className="flex-1 p-4 lg:p-6">
          {/* Video */}
          <VideoPlayer
            videoId={currentLesson?.video_id}
            isFreePreview={currentLesson?.is_free_preview || false}
            freePreviewEndSeconds={currentLesson?.free_preview_end_seconds}
            hasPurchased={hasPurchased}
            isLocked={isLocked}
            onCheckout={() => setOrderBumpOpen(true)}
            checkoutLoading={false}
          />

          {/* Purchase CTA for visitors who haven't bought yet */}
          {!hasPurchased && currentLesson?.is_free_preview && (
            <div className="mt-4 flex items-center justify-between gap-4 rounded-lg border border-primary/20 bg-primary/5 p-4">
              <div>
                <p className="font-medium text-foreground">
                  Ready to unlock the full course?
                </p>
                <p className="text-sm text-muted-foreground">
                  Get instant access to all {lessons.length} lessons and lifetime updates.
                </p>
              </div>
              <Button
                className="shrink-0 glow-sm font-semibold"
                onClick={() => setOrderBumpOpen(true)}
              >
                Get Full Access
              </Button>
            </div>
          )}

          {/* Lesson info */}
          <div className="mt-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h1 className="font-display text-xl font-bold text-foreground lg:text-2xl">
                  {currentLesson?.title}
                </h1>
                {currentLesson?.description && (
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {currentLesson.description}
                  </p>
                )}
              </div>
              {user && hasPurchased && !isCurrentCompleted && (
                <Button
                  onClick={() => markComplete.mutate()}
                  disabled={markComplete.isPending}
                  size="sm"
                  variant="secondary"
                  className="shrink-0 gap-2"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Mark Complete
                </Button>
              )}
              {isCurrentCompleted && (
                <span className="flex shrink-0 items-center gap-1.5 text-sm text-primary">
                  <CheckCircle2 className="h-4 w-4" />
                  Completed
                </span>
              )}
            </div>

            {/* Lesson summary & chapters */}
            {currentLesson && (
              <LessonContent lessonId={currentLesson.id} />
            )}
            <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
              <Button
                variant="ghost"
                size="sm"
                disabled={!prevLesson}
                onClick={() =>
                  prevLesson && navigate(`/course/${courseId}/${prevLesson.id}`)
                }
                className="gap-1 text-xs"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <span className="text-xs text-muted-foreground">
                {currentIndex + 1} / {lessons.length}
              </span>
              <Button
                variant="ghost"
                size="sm"
                disabled={!nextLesson}
                onClick={() =>
                  nextLesson && navigate(`/course/${courseId}/${nextLesson.id}`)
                }
                className="gap-1 text-xs"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Lesson list (below video on mobile) */}
          <div className="mt-6 rounded-lg border border-border bg-card p-4 lg:hidden">
            <LessonList
              lessons={lessons}
              currentLessonId={currentLesson?.id || ""}
              hasPurchased={hasPurchased}
              completedLessonIds={completedLessonIds}
              onSelectLesson={(id) => navigate(`/course/${courseId}/${id}`)}
              onCheckout={() => setOrderBumpOpen(true)}
              checkoutLoading={false}
            />
          </div>

          {/* Upsell sidebar (below lesson list on mobile) */}
          <div className="mt-6 lg:hidden">
            <UpsellSidebar hasPurchased={hasPurchased} hasProposalKit={hasProposalKit} onCheckout={() => setOrderBumpOpen(true)} checkoutLoading={false} courseId={courseId} />
          </div>
          {/* Certificate (mobile) */}
          {user && hasPurchased && courseId && (
            <div className="mt-6 lg:hidden">
              <CertificateSection
                courseId={courseId}
                userId={user.id}
                overallProgress={overallProgress}
                totalLessons={lessons.length}
                defaultName={profile?.full_name || ""}
              />
            </div>
          )}
        </div>

        {/* Right sidebar — desktop */}
        <aside className="hidden w-80 shrink-0 border-l border-border lg:block">
          <div className="sticky top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto p-4">
            <div className="mb-6">
              <LessonList
                lessons={lessons}
                currentLessonId={currentLesson?.id || ""}
                hasPurchased={hasPurchased}
                completedLessonIds={completedLessonIds}
                onSelectLesson={(id) => navigate(`/course/${courseId}/${id}`)}
                onCheckout={() => setOrderBumpOpen(true)}
                checkoutLoading={false}
              />
            </div>
            <div className="border-t border-border pt-4">
              <UpsellSidebar hasPurchased={hasPurchased} hasProposalKit={hasProposalKit} onCheckout={() => setOrderBumpOpen(true)} checkoutLoading={false} courseId={courseId} />
            </div>
            {user && hasPurchased && courseId && (
              <div className="border-t border-border pt-4 mt-4">
                <CertificateSection
                  courseId={courseId}
                  userId={user.id}
                  overallProgress={overallProgress}
                  totalLessons={lessons.length}
                  defaultName={profile?.full_name || ""}
                />
              </div>
            )}
          </div>
        </aside>

        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
            <aside className="absolute right-0 top-14 bottom-0 w-80 max-w-[85vw] overflow-y-auto border-l border-border bg-background p-4 animate-slide-in-right">
              <div className="mb-6">
                <LessonList
                  lessons={lessons}
                  currentLessonId={currentLesson?.id || ""}
                  hasPurchased={hasPurchased}
                  completedLessonIds={completedLessonIds}
                  onSelectLesson={(id) => {
                    navigate(`/course/${courseId}/${id}`);
                    setSidebarOpen(false);
                  }}
                  onCheckout={() => setOrderBumpOpen(true)}
                  checkoutLoading={false}
                />
              </div>
              <div className="border-t border-border pt-4">
                <UpsellSidebar hasPurchased={hasPurchased} hasProposalKit={hasProposalKit} onCheckout={() => setOrderBumpOpen(true)} checkoutLoading={false} courseId={courseId} />
              </div>
              {user && hasPurchased && courseId && (
                <div className="border-t border-border pt-4 mt-4">
                  <CertificateSection
                    courseId={courseId}
                    userId={user.id}
                    overallProgress={overallProgress}
                    totalLessons={lessons.length}
                    defaultName={profile?.full_name || ""}
                  />
                </div>
              )}
            </aside>
          </div>
        )}
      </div>
      <OrderBumpModal open={orderBumpOpen} onOpenChange={setOrderBumpOpen} email={user?.email} showPreviewLink={false} />
    </div>
  );
}
