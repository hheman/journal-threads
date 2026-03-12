interface TagBadgeProps {
  tag: string;
  onClick?: () => void;
  active?: boolean;
  removable?: boolean;
  onRemove?: () => void;
}

// Deterministic color from tag name
const PALETTE: [string, string][] = [
  ["bg-violet-100 text-violet-700 border-violet-200", "ring-violet-400"],
  ["bg-blue-100 text-blue-700 border-blue-200", "ring-blue-400"],
  ["bg-emerald-100 text-emerald-700 border-emerald-200", "ring-emerald-400"],
  ["bg-amber-100 text-amber-700 border-amber-200", "ring-amber-400"],
  ["bg-rose-100 text-rose-700 border-rose-200", "ring-rose-400"],
  ["bg-cyan-100 text-cyan-700 border-cyan-200", "ring-cyan-400"],
  ["bg-indigo-100 text-indigo-700 border-indigo-200", "ring-indigo-400"],
  ["bg-pink-100 text-pink-700 border-pink-200", "ring-pink-400"],
];

function tagColor(tag: string): [string, string] {
  let h = 0;
  for (let i = 0; i < tag.length; i++) h = tag.charCodeAt(i) + ((h << 5) - h);
  return PALETTE[Math.abs(h) % PALETTE.length];
}

export function TagBadge({
  tag,
  onClick,
  active,
  removable,
  onRemove,
}: TagBadgeProps) {
  const [base, ring] = tagColor(tag);
  return (
    <span
      onClick={onClick}
      className={[
        "inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-medium border transition-all select-none",
        base,
        onClick ? "cursor-pointer hover:opacity-75" : "",
        active ? `ring-2 ring-offset-1 ${ring}` : "",
      ].join(" ")}
    >
      #{tag}
      {removable && onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 leading-none opacity-60 hover:opacity-100 transition-opacity"
          aria-label={`Remove tag ${tag}`}
        >
          ×
        </button>
      )}
    </span>
  );
}
