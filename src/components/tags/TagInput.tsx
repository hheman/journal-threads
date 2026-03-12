import { useState, useRef, useEffect, type KeyboardEvent } from "react";
import { TagBadge } from "./TagBadge";

interface TagInputProps {
  tags: string[];
  allTags: string[];
  onSave: (tags: string[]) => void;
  onCancel: () => void;
}

export function TagInput({ tags, allTags, onSave, onCancel }: TagInputProps) {
  const [current, setCurrent] = useState<string[]>(tags);
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const addTag = (raw: string) => {
    const clean = raw
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/^#/, "");
    if (clean && !current.includes(clean)) {
      setCurrent((prev) => [...prev, clean]);
    }
    setInput("");
    setSuggestions([]);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (input.trim()) addTag(input);
    } else if (e.key === "Backspace" && !input && current.length > 0) {
      setCurrent((prev) => prev.slice(0, -1));
    } else if (e.key === "Escape") {
      onCancel();
    }
  };

  const handleChange = (val: string) => {
    setInput(val);
    const q = val.toLowerCase().replace(/^#/, "");
    setSuggestions(
      q
        ? allTags
            .filter((t) => t.includes(q) && !current.includes(t))
            .slice(0, 6)
        : [],
    );
  };

  return (
    <div className="flex flex-col gap-1 w-full">
      <div className="flex flex-wrap items-center gap-1 border border-border rounded-lg px-2 py-1.5 bg-background focus-within:ring-1 focus-within:ring-ring min-w-[180px]">
        {current.map((tag) => (
          <TagBadge
            key={tag}
            tag={tag}
            removable
            onRemove={() => setCurrent((prev) => prev.filter((t) => t !== tag))}
          />
        ))}
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            // Small delay so suggestion clicks register first
            setTimeout(() => {
              const final = input.trim()
                ? [
                    ...current,
                    ...input
                      .trim()
                      .toLowerCase()
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  ]
                : current;
              onSave([...new Set(final)]);
            }, 180);
          }}
          placeholder={current.length === 0 ? "type tags, press Enter…" : ""}
          className="outline-none bg-transparent text-xs min-w-[100px] flex-1 placeholder:text-muted-foreground/50"
        />
      </div>
      {suggestions.length > 0 && (
        <div className="flex flex-wrap gap-1 px-1">
          <span className="text-xs text-muted-foreground/50 self-center">
            suggestions:
          </span>
          {suggestions.map((s) => (
            <button
              key={s}
              onMouseDown={(e) => {
                e.preventDefault();
                addTag(s);
              }}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              #{s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
