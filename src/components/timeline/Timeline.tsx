import { useMemo, useState } from "react";
import { format, startOfMonth, isSameMonth } from "date-fns";
import { ChevronDown, ChevronRight, CalendarDays } from "lucide-react";
import { useApp } from "../../store/AppContext";
import type { Post } from "../../types";

interface DayGroup {
  date: Date;
  label: string;
  posts: Post[];
}

interface MonthGroup {
  key: string;
  label: string; // "March 2026"
  monthDate: Date;
  days: DayGroup[];
  totalPosts: number;
}

function buildTimeline(posts: Post[]): MonthGroup[] {
  const monthMap = new Map<string, MonthGroup>();

  for (const post of posts) {
    const d = new Date(post.createdAt);
    const monthKey = format(d, "yyyy-MM");

    if (!monthMap.has(monthKey)) {
      monthMap.set(monthKey, {
        key: monthKey,
        label: format(d, "MMMM yyyy"),
        monthDate: startOfMonth(d),
        days: [],
        totalPosts: 0,
      });
    }

    const monthGroup = monthMap.get(monthKey)!;
    const dayKey = format(d, "yyyy-MM-dd");
    let dayGroup = monthGroup.days.find(
      (dg) => format(dg.date, "yyyy-MM-dd") === dayKey,
    );

    if (!dayGroup) {
      dayGroup = { date: d, label: format(d, "d"), posts: [] };
      monthGroup.days.push(dayGroup);
    }

    dayGroup.posts.push(post);
    monthGroup.totalPosts += 1;
  }

  // Sort months newest-first, days newest-first within each month
  return Array.from(monthMap.values())
    .sort((a, b) => b.monthDate.getTime() - a.monthDate.getTime())
    .map((m) => ({
      ...m,
      days: m.days.sort((a, b) => b.date.getTime() - a.date.getTime()),
    }));
}

function scrollToPost(postId: string) {
  document
    .getElementById(`post-${postId}`)
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function PostDots({ count }: { count: number }) {
  const dots = Math.min(count, 5);
  return (
    <span className="flex gap-0.5 items-center">
      {Array.from({ length: dots }).map((_, i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-primary/60 inline-block"
        />
      ))}
      {count > 5 && (
        <span className="text-[10px] text-muted-foreground ml-0.5">
          +{count - 5}
        </span>
      )}
    </span>
  );
}

export function Timeline() {
  const { allThreadPosts, state } = useApp();
  const groups = useMemo(() => buildTimeline(allThreadPosts), [allThreadPosts]);

  // Track which months are expanded; default: expand current month
  const currentMonthKey = format(new Date(), "yyyy-MM");
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set([currentMonthKey, groups[0]?.key].filter(Boolean)),
  );

  const toggle = (key: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const isCurrentMonth = (monthDate: Date) =>
    isSameMonth(monthDate, new Date());

  if (allThreadPosts.length === 0) {
    return (
      <aside className="w-44 border-l border-border bg-sidebar flex flex-col overflow-hidden">
        <div className="px-3 py-3 border-b border-border/50 flex items-center gap-2">
          <CalendarDays size={14} className="text-muted-foreground" />
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Timeline
          </h2>
        </div>
        <div className="flex-1 flex items-center justify-center p-4">
          <p className="text-xs text-muted-foreground/50 text-center leading-relaxed">
            Posts will appear here grouped by date
          </p>
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-44 border-l border-border bg-sidebar flex flex-col overflow-hidden select-none">
      <div className="px-3 py-3 border-b border-border/50 flex items-center gap-2 shrink-0">
        <CalendarDays size={14} className="text-muted-foreground" />
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Timeline
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {/* Thread name context */}
        {state.activeView !== "bookmarks" && (
          <p className="px-3 pb-2 text-[10px] text-muted-foreground/50 truncate">
            {state.threads.find((t) => t.id === state.activeThreadId)?.name}
          </p>
        )}

        {groups.map((month) => {
          const isOpen = expanded.has(month.key);
          const isCurrent = isCurrentMonth(month.monthDate);

          return (
            <div key={month.key} className="mb-1">
              {/* Month row */}
              <button
                onClick={() => toggle(month.key)}
                className={[
                  "w-full flex items-center justify-between px-3 py-1.5 text-xs font-medium rounded-md mx-1 transition-colors",
                  isCurrent
                    ? "text-primary hover:bg-primary/5"
                    : "text-foreground hover:bg-muted",
                ].join(" ")}
                style={{ width: "calc(100% - 8px)" }}
              >
                <span className="flex items-center gap-1">
                  {isOpen ? (
                    <ChevronDown size={10} />
                  ) : (
                    <ChevronRight size={10} />
                  )}
                  {format(month.monthDate, "MMM yyyy")}
                </span>
                <span className="text-[10px] text-muted-foreground tabular-nums">
                  {month.totalPosts}
                </span>
              </button>

              {/* Day rows */}
              {isOpen && (
                <div className="ml-4 mr-1 mb-1">
                  {month.days.map((day) => (
                    <button
                      key={format(day.date, "yyyy-MM-dd")}
                      onClick={() => scrollToPost(day.posts[0].id)}
                      title={`${format(day.date, "MMMM d, yyyy")} — ${day.posts.length} post${day.posts.length !== 1 ? "s" : ""}`}
                      className="w-full flex items-center justify-between px-2 py-1 text-xs text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors"
                    >
                      <span className="flex items-center gap-1.5">
                        <span className="tabular-nums w-4 text-right">
                          {day.label}
                        </span>
                        <PostDots count={day.posts.length} />
                      </span>
                      <span className="text-[10px] tabular-nums">
                        {day.posts.length}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
