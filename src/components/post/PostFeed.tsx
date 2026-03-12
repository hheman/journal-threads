import { useCallback, useEffect, useRef } from "react";
import { format, isSameDay } from "date-fns";
import { PenLine, Search, X } from "lucide-react";
import { PostCard } from "./PostCard";
import { TagBadge } from "../tags/TagBadge";
import { useApp } from "../../store/AppContext";

export function PostFeed() {
  const { state, dispatch, activeThreadPosts, allTags } = useApp();
  const feedRef = useRef<HTMLDivElement>(null);

  const activeThread = state.threads.find((t) => t.id === state.activeThreadId);
  const isFiltering =
    state.searchQuery.trim() !== "" || state.activeTags.length > 0;
  const rawThreadPosts = state.posts.filter(
    (p) => p.threadId === state.activeThreadId,
  );

  const handleCreateFirstPost = () => {
    dispatch({ type: "CREATE_POST", threadId: state.activeThreadId });
  };

  const handleSplitPost = useCallback(
    (afterPostId: string) => {
      dispatch({
        type: "CREATE_POST",
        threadId: state.activeThreadId,
        afterPostId,
      });
    },
    [dispatch, state.activeThreadId],
  );

  const handleClearNewPostId = useCallback(() => {
    dispatch({ type: "CLEAR_NEW_POST_ID" });
  }, [dispatch]);

  // Scroll to newly created post
  useEffect(() => {
    if (!state.newPostId) return;
    const el = document.getElementById(`post-${state.newPostId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [state.newPostId]);

  // ── Group posts by date for date separators ──────────────────────────────
  const groups: { date: Date; posts: typeof activeThreadPosts }[] = [];
  activeThreadPosts.forEach((post) => {
    const d = new Date(post.createdAt);
    const last = groups[groups.length - 1];
    if (!last || !isSameDay(last.date, d)) {
      groups.push({ date: d, posts: [post] });
    } else {
      last.posts.push(post);
    }
  });

  // ── Empty states ─────────────────────────────────────────────────────────
  if (rawThreadPosts.length === 0 && state.activeView === "thread") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center p-10 select-none">
        <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
          <PenLine className="w-6 h-6 text-muted-foreground" />
        </div>
        <h3 className="font-semibold text-foreground">
          Start "{activeThread?.name}"
        </h3>
        <p className="text-sm text-muted-foreground max-w-xs">
          Click below to write your first entry. Press{" "}
          <kbd className="px-1 py-0.5 rounded bg-muted text-xs font-mono">
            Enter ↵ Enter ↵
          </kbd>{" "}
          at the end of a post to start a new one.
        </p>
        <button
          onClick={handleCreateFirstPost}
          className="mt-1 px-4 py-1.5 bg-foreground text-background rounded text-sm font-medium hover:opacity-80 transition-opacity"
        >
          Start writing
        </button>
      </div>
    );
  }

  if (
    state.activeView === "bookmarks" &&
    activeThreadPosts.length === 0 &&
    !isFiltering
  ) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center p-10 select-none">
        <p className="text-muted-foreground font-medium">No bookmarks yet</p>
        <p className="text-sm text-muted-foreground/60">
          Hover a post and click the ★ icon to bookmark it.
        </p>
      </div>
    );
  }

  if (activeThreadPosts.length === 0 && isFiltering) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center p-10 select-none">
        <Search className="w-8 h-8 text-muted-foreground/40" />
        <p className="text-muted-foreground">No posts match your filter</p>
        <button
          onClick={() => {
            dispatch({ type: "SET_SEARCH_QUERY", query: "" });
            dispatch({ type: "CLEAR_ACTIVE_TAGS" });
          }}
          className="flex items-center gap-1 text-sm text-foreground hover:underline"
        >
          <X size={14} /> Clear filters
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* ── Active filter pills ── */}
      {(state.activeTags.length > 0 || state.searchQuery) && (
        <div className="flex items-center gap-2 px-5 py-2 border-b border-border flex-wrap">
          <span className="text-xs text-muted-foreground">Filtered by:</span>
          {state.searchQuery && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-accent text-foreground border border-border">
              "{state.searchQuery}"
              <button
                onClick={() =>
                  dispatch({ type: "SET_SEARCH_QUERY", query: "" })
                }
              >
                <X size={10} />
              </button>
            </span>
          )}
          {state.activeTags.map((tag) => (
            <TagBadge
              key={tag}
              tag={tag}
              active
              removable
              onRemove={() => dispatch({ type: "TOGGLE_ACTIVE_TAG", tag })}
            />
          ))}
        </div>
      )}

      {/* ── Post feed ── */}
      <div ref={feedRef} className="flex-1 overflow-y-auto px-5 py-5">
        {groups.map(({ date, posts }) => (
          <div key={date.toISOString()}>
            {/* Date label */}
            <div className="mb-3 mt-4 first:mt-0">
              <span className="text-xs text-muted-foreground select-none">
                {format(date, "EEEE, MMMM d, yyyy")}
              </span>
              <div className="mt-1.5 h-px bg-border" />
            </div>
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                isNew={post.id === state.newPostId}
                onSplitPost={() => handleSplitPost(post.id)}
                allTags={allTags}
                onFocused={
                  post.id === state.newPostId ? handleClearNewPostId : undefined
                }
              />
            ))}
          </div>
        ))}

        {/* New post button */}
        {state.activeView === "thread" && !isFiltering && (
          <button
            onClick={() =>
              dispatch({ type: "CREATE_POST", threadId: state.activeThreadId })
            }
            className="w-full mt-1 py-2.5 border border-dashed border-border rounded text-sm text-muted-foreground hover:border-foreground/30 hover:text-foreground transition-all"
          >
            + New post
          </button>
        )}

        {/* Bottom padding */}
        <div className="h-10" />
      </div>
    </div>
  );
}
