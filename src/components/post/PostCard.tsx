import { useState, useCallback, useRef, useEffect } from "react";
import { format } from "date-fns";
import {
  Bookmark,
  BookmarkCheck,
  Trash2,
  Tag,
  X,
  MoreHorizontal,
} from "lucide-react";
import { BlockNotePostEditor } from "./BlockNotePostEditor";
import { TagBadge } from "../tags/TagBadge";
import { TagInput } from "../tags/TagInput";
import { useApp } from "../../store/AppContext";
import type { Post } from "../../types";

interface PostCardProps {
  post: Post;
  isNew?: boolean;
  onSplitPost: () => void;
  allTags: string[];
  onFocused?: () => void;
}

export function PostCard({
  post,
  isNew,
  onSplitPost,
  allTags,
  onFocused,
}: PostCardProps) {
  const { dispatch } = useApp();
  const [showTagInput, setShowTagInput] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showMenu) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showMenu]);

  const handleContentChange = useCallback(
    (content: unknown[]) => {
      dispatch({ type: "UPDATE_POST_CONTENT", id: post.id, content });
    },
    [dispatch, post.id],
  );

  const handleToggleBookmark = () =>
    dispatch({ type: "TOGGLE_BOOKMARK", id: post.id });

  const handleDelete = () => {
    if (window.confirm("Delete this post? This cannot be undone.")) {
      dispatch({ type: "DELETE_POST", id: post.id });
    }
  };

  const handleSaveTags = (tags: string[]) => {
    dispatch({ type: "SET_POST_TAGS", id: post.id, tags });
    setShowTagInput(false);
  };

  return (
    <article
      id={`post-${post.id}`}
      className="group relative rounded border border-border bg-background mb-3"
    >
      {/* ── Header: no divider line ── */}
      <div className="flex items-center justify-between px-4 pt-2.5 pb-1.5">
        <time
          dateTime={post.createdAt}
          className="text-xs text-muted-foreground tabular-nums"
        >
          {format(new Date(post.createdAt), "MMM d, yyyy · h:mm a")}
        </time>

        {/* ── Actions ── */}

        {/* Mobile: 3-dot menu */}
        <div ref={menuRef} className="relative sm:hidden">
          <button
            onClick={() => setShowMenu((v) => !v)}
            title="Post actions"
            className="p-1.5 rounded text-muted-foreground hover:bg-accent transition-colors"
          >
            <MoreHorizontal size={15} />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-full mt-1 z-50 min-w-[200px] rounded border border-border bg-background shadow-sm py-1">
              <button
                onClick={() => {
                  handleToggleBookmark();
                  setShowMenu(false);
                }}
                className="flex w-full items-center gap-2.5 px-3 py-1.5 text-sm text-foreground hover:bg-accent transition-colors"
              >
                {post.bookmarked ? (
                  <>
                    <BookmarkCheck size={13} className="text-amber-500" />{" "}
                    Remove bookmark
                  </>
                ) : (
                  <>
                    <Bookmark size={13} /> Bookmark
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  setShowTagInput((v) => !v);
                  setShowMenu(false);
                }}
                className="flex w-full items-center gap-2.5 px-3 py-1.5 text-sm text-foreground hover:bg-accent transition-colors"
              >
                {showTagInput ? (
                  <>
                    <X size={13} /> Close tags
                  </>
                ) : (
                  <>
                    <Tag size={13} /> Edit tags
                  </>
                )}
              </button>

              <div className="my-1 border-t border-border" />

              <button
                onClick={() => {
                  handleDelete();
                  setShowMenu(false);
                }}
                className="flex w-full items-center gap-2.5 px-3 py-1.5 text-sm text-destructive hover:bg-accent transition-colors"
              >
                <Trash2 size={13} /> Delete post
              </button>
            </div>
          )}
        </div>

        {/* Desktop: individual icon buttons, visible on hover */}
        <div className="hidden sm:flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleToggleBookmark}
            title={post.bookmarked ? "Remove bookmark" : "Bookmark"}
            className="p-1.5 rounded text-muted-foreground hover:bg-accent transition-colors"
          >
            {post.bookmarked ? (
              <BookmarkCheck size={14} className="text-amber-500" />
            ) : (
              <Bookmark size={14} />
            )}
          </button>
          <button
            onClick={() => setShowTagInput((v) => !v)}
            title="Edit tags"
            className="p-1.5 rounded text-muted-foreground hover:bg-accent transition-colors"
          >
            {showTagInput ? <X size={14} /> : <Tag size={14} />}
          </button>
          <button
            onClick={handleDelete}
            title="Delete post"
            className="p-1.5 rounded text-muted-foreground hover:text-destructive hover:bg-accent transition-colors"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* ── Editor ── */}
      <div className="px-1">
        <BlockNotePostEditor
          initialContent={post.content}
          autoFocus={isNew}
          onChange={handleContentChange}
          onSplitPost={onSplitPost}
          onFocused={onFocused}
          onEditTags={() => setShowTagInput(true)}
        />
      </div>

      {/* ── Footer: tags, no divider line ── */}
      <div className="px-4 pb-2.5 pt-1 min-h-[32px] flex items-start gap-1.5 flex-wrap">
        {showTagInput ? (
          <TagInput
            tags={post.tags}
            allTags={allTags}
            onSave={handleSaveTags}
            onCancel={() => setShowTagInput(false)}
          />
        ) : (
          <>
            {post.tags.map((tag) => (
              <TagBadge key={tag} tag={tag} />
            ))}
            {post.tags.length === 0 && (
              <button
                onClick={() => setShowTagInput(true)}
                className="text-xs text-muted-foreground/40 hover:text-muted-foreground transition-colors"
              >
                + add tags
              </button>
            )}
          </>
        )}
      </div>
    </article>
  );
}
