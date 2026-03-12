import { useRef, useState } from "react";
import { Search, X, BookmarkCheck, BookOpen, Plus, Menu } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { PostFeed } from "../post/PostFeed";
import { Timeline } from "../timeline/Timeline";
import { useApp } from "../../store/AppContext";

function ThreadHeader({ onMenuClick }: { onMenuClick: () => void }) {
  const { state, dispatch } = useApp();
  const searchRef = useRef<HTMLInputElement>(null);

  const activeThread = state.threads.find((t) => t.id === state.activeThreadId);
  const title =
    state.activeView === "bookmarks"
      ? "Bookmarks"
      : (activeThread?.name ?? "Journal");
  const Icon = state.activeView === "bookmarks" ? BookmarkCheck : BookOpen;

  return (
    <header className="shrink-0 flex items-center gap-3 px-4 py-2.5 border-b border-border bg-background z-10">
      {/* Hamburger — mobile only */}
      <button
        onClick={onMenuClick}
        className="md:hidden p-1.5 rounded text-muted-foreground hover:bg-accent transition-colors shrink-0"
        aria-label="Toggle sidebar"
      >
        <Menu size={16} />
      </button>

      {/* Thread title */}
      <div className="flex items-center gap-2 min-w-0">
        <Icon size={15} className="text-muted-foreground shrink-0" />
        <h1 className="font-medium text-sm text-foreground truncate">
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
          placeholder="Search…"
          className="h-7 pl-8 pr-7 w-40 sm:w-52 text-sm rounded border border-border bg-accent/50 outline-none focus:ring-1 focus:ring-ring focus:bg-background transition-all placeholder:text-muted-foreground/50"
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
          className="hidden sm:flex items-center gap-1.5 h-7 px-3 rounded bg-foreground text-background text-xs font-medium hover:opacity-80 transition-opacity shrink-0"
        >
          <Plus size={13} />
          New post
        </button>
      )}
    </header>
  );
}

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar: fixed overlay on mobile, static on md+ */}
      <div
        className={[
          "fixed inset-y-0 left-0 z-40 transition-transform md:static md:z-auto md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        <ThreadHeader onMenuClick={() => setSidebarOpen((v) => !v)} />
        <PostFeed />
      </main>

      {/* Timeline: hidden below lg */}
      <div className="hidden lg:flex">
        <Timeline />
      </div>
    </div>
  );
}
