import { useRef } from "react";
import { Search, X, BookmarkCheck, BookOpen, Plus } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { PostFeed } from "../post/PostFeed";
import { Timeline } from "../timeline/Timeline";
import { useApp } from "../../store/AppContext";

function ThreadHeader() {
  const { state, dispatch } = useApp();
  const searchRef = useRef<HTMLInputElement>(null);

  const activeThread = state.threads.find((t) => t.id === state.activeThreadId);
  const title =
    state.activeView === "bookmarks"
      ? "Bookmarks"
      : (activeThread?.name ?? "Journal");
  const Icon = state.activeView === "bookmarks" ? BookmarkCheck : BookOpen;

  return (
    <header className="shrink-0 flex items-center gap-3 px-5 py-3 border-b border-border bg-background/80 backdrop-blur-sm z-10">
      {/* Thread title */}
      <div className="flex items-center gap-2 min-w-0">
        <Icon
          size={16}
          className={
            state.activeView === "bookmarks" ? "text-amber-500" : "text-primary"
          }
        />
        <h1 className="font-semibold text-sm text-foreground truncate">
          {title}
        </h1>
      </div>

      <div className="flex-1" />

      {/* Search */}
      <div className="relative flex items-center">
        <Search
          size={13}
          className="absolute left-2.5 text-muted-foreground pointer-events-none"
        />
        <input
          ref={searchRef}
          value={state.searchQuery}
          onChange={(e) =>
            dispatch({ type: "SET_SEARCH_QUERY", query: e.target.value })
          }
          placeholder="Search posts…"
          className="h-8 pl-8 pr-7 w-52 text-sm rounded-lg border border-border bg-muted/40 outline-none focus:ring-1 focus:ring-ring focus:bg-background transition-all placeholder:text-muted-foreground/50"
        />
        {state.searchQuery && (
          <button
            onClick={() => {
              dispatch({ type: "SET_SEARCH_QUERY", query: "" });
              searchRef.current?.focus();
            }}
            className="absolute right-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={12} />
          </button>
        )}
      </div>

      {/* New post button (only in thread view) */}
      {state.activeView === "thread" && (
        <button
          onClick={() =>
            dispatch({ type: "CREATE_POST", threadId: state.activeThreadId })
          }
          className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors shadow-sm shrink-0"
        >
          <Plus size={13} />
          New post
        </button>
      )}
    </header>
  );
}

export function AppLayout() {
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar />

      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        <ThreadHeader />
        <PostFeed />
      </main>

      <Timeline />
    </div>
  );
}
