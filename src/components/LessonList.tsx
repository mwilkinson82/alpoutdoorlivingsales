import { CheckCircle2, Circle, Lock, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Tables } from "@/integrations/supabase/types";

interface LessonListProps {
  lessons: Tables<"lessons">[];
  currentLessonId: string;
  hasPurchased: boolean;
  completedLessonIds: Set<string>;
  onSelectLesson: (lessonId: string) => void;
}

export function LessonList({
  lessons,
  currentLessonId,
  hasPurchased,
  completedLessonIds,
  onSelectLesson,
}: LessonListProps) {
  return (
    <div className="space-y-1">
      <h3 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Lessons
      </h3>
      {lessons.map((lesson, index) => {
        const isCurrent = lesson.id === currentLessonId;
        const isCompleted = completedLessonIds.has(lesson.id);
        const isAccessible = hasPurchased || lesson.is_free_preview;

        return (
          <button
            key={lesson.id}
            onClick={() => isAccessible && onSelectLesson(lesson.id)}
            disabled={!isAccessible}
            className={cn(
              "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors",
              isCurrent
                ? "bg-primary/10 text-primary"
                : isAccessible
                ? "text-foreground hover:bg-accent"
                : "cursor-not-allowed text-muted-foreground/50"
            )}
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center">
              {isCompleted ? (
                <CheckCircle2 className="h-4 w-4 text-primary" />
              ) : !isAccessible ? (
                <Lock className="h-3.5 w-3.5" />
              ) : isCurrent ? (
                <PlayCircle className="h-4 w-4 text-primary" />
              ) : (
                <Circle className="h-3.5 w-3.5 text-muted-foreground" />
              )}
            </span>
            <span className="flex-1 truncate">
              <span className="text-muted-foreground mr-2">{index + 1}.</span>
              {lesson.title}
            </span>
            {lesson.is_free_preview && !hasPurchased && (
              <span className="shrink-0 rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                Free
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
