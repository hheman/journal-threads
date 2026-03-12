import { useEffect, useRef, useState } from "react";
import {
  useCreateBlockNote,
  SuggestionMenuController,
  getDefaultReactSlashMenuItems,
} from "@blocknote/react";
import { BlockNoteView } from "@blocknote/shadcn";
import "@blocknote/core/fonts/inter.css";
import "@blocknote/shadcn/style.css";
import { Tag } from "lucide-react";

interface BlockNotePostEditorProps {
  initialContent: unknown[];
  autoFocus?: boolean;
  onChange: (content: unknown[]) => void;
  onSplitPost: () => void;
  onFocused?: () => void;
  onEditTags?: () => void;
}

function isBlockEmpty(block: { content?: unknown[] }): boolean {
  const content = block?.content;
  if (!Array.isArray(content) || content.length === 0) return true;
  if (
    content.length === 1 &&
    (content[0] as { type?: string; text?: string }).type === "text" &&
    (content[0] as { type?: string; text?: string }).text === ""
  )
    return true;
  return false;
}

/** Observe `.dark` on <html> so the editor theme matches the app theme. */
function useDarkMode(): boolean {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );
  useEffect(() => {
    const obs = new MutationObserver(() =>
      setDark(document.documentElement.classList.contains("dark")),
    );
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => obs.disconnect();
  }, []);
  return dark;
}

export function BlockNotePostEditor({
  initialContent,
  autoFocus,
  onChange,
  onSplitPost,
  onFocused,
  onEditTags,
}: BlockNotePostEditorProps) {
  const dark = useDarkMode();
  const editor = useCreateBlockNote({
    initialContent:
      (initialContent?.length ?? 0) > 0
        ? (initialContent as unknown as any[])
        : undefined,
  });

  const containerRef = useRef<HTMLDivElement>(null);
  // Stable refs to avoid stale closures in event listener
  const onSplitRef = useRef(onSplitPost);
  const onChangeRef = useRef(onChange);
  const onFocusedRef = useRef(onFocused);
  const onEditTagsRef = useRef(onEditTags);
  onSplitRef.current = onSplitPost;
  onChangeRef.current = onChange;
  onFocusedRef.current = onFocused;
  onEditTagsRef.current = onEditTags;

  // Auto-focus when this post is newly created
  useEffect(() => {
    if (!autoFocus) return;
    const timer = setTimeout(() => {
      editor.focus();
      onFocusedRef.current?.();
    }, 60);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // intentionally runs once at mount

  // Double-Enter → split into a new post
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+Enter (Mac) / Ctrl+Enter (Win/Linux) → always split into a new post
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && !e.shiftKey) {
        e.preventDefault();
        e.stopPropagation();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onChangeRef.current(editor.document as any[]);
        onSplitRef.current();
        return;
      }

      if (e.key !== "Enter" || e.shiftKey || e.ctrlKey || e.metaKey) return;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const blocks = editor.document as any[];
      // Need at least 2 blocks: some content + one trailing empty block
      if (blocks.length < 2) return;

      const lastBlock = blocks[blocks.length - 1];
      if (!isBlockEmpty(lastBlock)) return;

      // Check cursor is on the last (empty) block
      try {
        const { block: cursorBlock } = editor.getTextCursorPosition();
        if (cursorBlock.id !== lastBlock.id) return;
      } catch {
        return;
      }

      // ✓ Double-Enter detected — prevent BlockNote from creating another block
      e.preventDefault();
      e.stopPropagation();

      // Remove the trailing empty block, then notify parent
      editor.removeBlocks([lastBlock]);
      requestAnimationFrame(() => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onChangeRef.current(editor.document as any[]);
        onSplitRef.current();
      });
    };

    // Capture phase so we run before BlockNote's own handler
    el.addEventListener("keydown", handleKeyDown, true);
    return () => el.removeEventListener("keydown", handleKeyDown, true);
  }, [editor]);

  return (
    <div ref={containerRef} className="bn-post-editor">
      <BlockNoteView
        editor={editor}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onChange={() => onChangeRef.current(editor.document as any[])}
        theme={dark ? "dark" : "light"}
        slashMenu={false}
      >
        <SuggestionMenuController
          triggerCharacter="/"
          getItems={async (query) => {
            const defaults = getDefaultReactSlashMenuItems(editor);
            const tagItem = {
              title: "Tag",
              subtext: "Edit tags for this post",
              onItemClick: () => {
                onEditTagsRef.current?.();
              },
              group: "Actions",
              icon: <Tag size={18} />,
              aliases: ["tag", "tags"],
            };
            const allItems = [...defaults, tagItem];
            if (!query) return allItems;
            const q = query.toLowerCase();
            return allItems.filter(
              (item) =>
                item.title.toLowerCase().includes(q) ||
                (item.aliases ?? []).some((a: string) =>
                  a.toLowerCase().includes(q),
                ),
            );
          }}
        />
      </BlockNoteView>
    </div>
  );
}
