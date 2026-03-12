import { useState, useCallback } from "react";
import { format } from "date-fns";
import { Bookmark, BookmarkCheck, Trash2, Tag, X } from "lucide-react";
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
      className="group relative rounded-xl border border-border bg-card shadow-sm mb-4 overflow-hidden transition-shadow hover:shadow-md"
    >
      {/* ── Header ── */}
      <div className="flex items-center justify-between px-4 pt-2.5 pb-2 border-b border-border/60">
        <time
          dateTime={post.createdAt}
          className="text-xs text-muted-foreground font-medium tabular-nums"
        >
          {format(new Date(post.createdAt), "MMM d, yyyy · h:mm a")}
        </time>

        {/* Action buttons — visible on hover */}
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleToggleBookmark}
            title={post.bookmarked ? "Remove bookmark" : "Bookmark post"}
            className={[
              "p-1.5 rounded-md transition-colors",
              post.bookmarked
                ? "text-amber-500 hover:bg-amber-50"
                : "text-muted-foreground hover:bg-muted",
            ].join(" ")}
          >
            {post.bookmarked ? (
              <BookmarkCheck size={14} />
            ) : (
              <Bookmark size={14} />
            )}
          </button>

          <button
            onClick={() => setShowTagInput((v) => !v)}
            title="Edit tags"
            className={[
              "p-1.5 rounded-md transition-colors",
              showTagInput
                ? "text-primary bg-primary/10"
                : "text-muted-foreground hover:bg-muted",
            ].join(" ")}
          >
            {showTagInput ? <X size={14} /> : <Tag size={14} />}
          </button>

          <button
            onClick={handleDelete}
            title="Delete post"
            className="p-1.5 rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* ── Editor ── */}
      <div className="px-1 py-0.5">
        <BlockNotePostEditor
          initialContent={post.content}
          autoFocus={isNew}
          onChange={handleContentChange}
          onSplitPost={onSplitPost}
          onFocused={onFocused}
        />
      </div>

      {/* ── Footer: tags ── */}
      <div className="px-4 py-2 border-t border-border/60 min-h-[36px] flex items-start gap-2 flex-wrap">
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
