import { useState } from "react";
import {
  BookmarkCheck,
  BookOpen,
  ChevronDown,
  Moon,
  PenSquare,
  Plus,
  Sun,
  Trash2,
} from "lucide-react";
import { TagBadge } from "../tags/TagBadge";
import { useApp } from "../../store/AppContext";

// Simple theme toggle stored in localStorage
function useTheme() {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );
  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
    setDark(next);
  };
  return { dark, toggle };
}

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const { state, dispatch, allTags } = useApp();
  const { dark, toggle: toggleTheme } = useTheme();
  const [newThreadName, setNewThreadName] = useState("");
  const [creatingThread, setCreatingThread] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [tagsExpanded, setTagsExpanded] = useState(true);

  const handleCreateThread = () => {
    const name = newThreadName.trim();
    if (!name) return;
    dispatch({ type: "CREATE_THREAD", name });
    setNewThreadName("");
    setCreatingThread(false);
  };

  const handleStartRename = (id: string, currentName: string) => {
    setRenamingId(id);
    setRenameValue(currentName);
  };

  const handleFinishRename = (id: string) => {
    const name = renameValue.trim();
    if (name) dispatch({ type: "RENAME_THREAD", id, name });
    setRenamingId(null);
  };

  const handleDeleteThread = (id: string) => {
    if (state.threads.length <= 1) return;
    if (window.confirm("Delete this thread and all its posts?")) {
      dispatch({ type: "DELETE_THREAD", id });
    }
  };

  const bookmarkCount = state.posts.filter((p) => p.bookmarked).length;

  return (
    <aside className="w-60 border-r border-border bg-sidebar flex flex-col overflow-hidden shrink-0">
      {/* ── Brand ── */}
      <div className="px-4 py-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-foreground flex items-center justify-center">
            <PenSquare size={13} className="text-background" />
          </div>
          <span className="font-semibold text-sm text-foreground">Threads</span>
        </div>
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-md text-muted-foreground hover:bg-muted transition-colors"
          title={dark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {dark ? <Sun size={14} /> : <Moon size={14} />}
        </button>
      </div>

      {/* ── Threads ── */}
      <div className="px-3 pt-3 pb-1">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60 px-1 mb-1.5">
          Threads
        </p>
        <div className="space-y-0.5">
          {state.threads.map((thread) => {
            const postCount = state.posts.filter(
              (p) => p.threadId === thread.id,
            ).length;
            const isActive =
              state.activeThreadId === thread.id &&
              state.activeView === "thread";

            return (
              <div
                key={thread.id}
                className={[
                  "group flex items-center gap-2 px-2 py-1.5 rounded transition-colors cursor-pointer",
                  isActive
                    ? "bg-accent text-foreground font-medium"
                    : "text-foreground hover:bg-accent",
                ].join(" ")}
                onClick={() => {
                  dispatch({ type: "SET_ACTIVE_THREAD", id: thread.id });
                  onClose?.();
                }}
              >
                <BookOpen size={13} className="shrink-0 opacity-70" />

                {renamingId === thread.id ? (
                  <input
                    autoFocus
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleFinishRename(thread.id);
                      if (e.key === "Escape") setRenamingId(null);
                    }}
                    onBlur={() => handleFinishRename(thread.id)}
                    onClick={(e) => e.stopPropagation()}
                    className="flex-1 text-sm bg-transparent outline-none border-b border-border"
                  />
                ) : (
                  <span
                    className="flex-1 text-sm truncate"
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      handleStartRename(thread.id, thread.name);
                    }}
                    title="Double-click to rename"
                  >
                    {thread.name}
                  </span>
                )}

                <span className="text-[10px] text-muted-foreground tabular-nums shrink-0">
                  {postCount}
                </span>

                {state.threads.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteThread(thread.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:text-destructive transition-all shrink-0"
                    title="Delete thread"
                  >
                    <Trash2 size={11} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* New thread input */}
        {creatingThread ? (
          <div className="mt-1 flex items-center gap-1">
            <input
              autoFocus
              value={newThreadName}
              onChange={(e) => setNewThreadName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreateThread();
                if (e.key === "Escape") {
                  setCreatingThread(false);
                  setNewThreadName("");
                }
              }}
              onBlur={() => {
                if (!newThreadName.trim()) setCreatingThread(false);
              }}
              placeholder="Thread name…"
              className="flex-1 text-sm bg-background border border-border rounded px-2 py-1 outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
        ) : (
          <button
            onClick={() => setCreatingThread(true)}
            className="mt-1.5 w-full flex items-center gap-1.5 px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-accent rounded transition-colors"
          >
            <Plus size={12} /> New thread
          </button>
        )}
      </div>

      <div className="mx-3 my-2 h-px bg-border" />

      {/* ── Bookmarks ── */}
      <div className="px-3">
        <button
          onClick={() => {
            dispatch({ type: "SET_VIEW", view: "bookmarks" });
            onClose?.();
          }}
          className={[
            "w-full flex items-center gap-2 px-2 py-1.5 rounded transition-colors",
            state.activeView === "bookmarks"
              ? "bg-accent text-foreground font-medium"
              : "text-foreground hover:bg-accent",
          ].join(" ")}
        >
          <BookmarkCheck size={13} className="shrink-0 opacity-70" />
          <span className="flex-1 text-sm text-left">Bookmarks</span>
          {bookmarkCount > 0 && (
            <span className="text-[10px] tabular-nums text-muted-foreground">
              {bookmarkCount}
            </span>
          )}
        </button>
      </div>

      <div className="mx-3 my-2 h-px bg-border" />
      <div className="px-3 flex-1 overflow-y-auto min-h-0">
        <button
          onClick={() => setTagsExpanded((v) => !v)}
          className="w-full flex items-center gap-1.5 px-1 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60 hover:text-muted-foreground transition-colors"
        >
          <ChevronDown
            size={10}
            className={`transition-transform ${tagsExpanded ? "" : "-rotate-90"}`}
          />
          Tags
          {allTags.length > 0 && (
            <span className="ml-auto normal-case">{allTags.length}</span>
          )}
        </button>

        {tagsExpanded && (
          <>
            {allTags.length === 0 ? (
              <p className="text-xs text-muted-foreground/40 px-1">
                No tags yet. Add tags to your posts.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1 pb-2">
                {allTags.map((tag) => (
                  <TagBadge
                    key={tag}
                    tag={tag}
                    active={state.activeTags.includes(tag)}
                    onClick={() => dispatch({ type: "TOGGLE_ACTIVE_TAG", tag })}
                  />
                ))}
              </div>
            )}
            {state.activeTags.length > 0 && (
              <button
                onClick={() => dispatch({ type: "CLEAR_ACTIVE_TAGS" })}
                className="text-xs text-muted-foreground hover:text-foreground mt-1 transition-colors"
              >
                Clear filter
              </button>
            )}
          </>
        )}
      </div>

      {/* ── Footer ── */}
      <div className="px-4 py-2 border-t border-border">
        <p className="text-[10px] text-muted-foreground/40 text-center">
          {state.posts.length} post{state.posts.length !== 1 ? "s" : ""} total
        </p>
      </div>
    </aside>
  );
}
