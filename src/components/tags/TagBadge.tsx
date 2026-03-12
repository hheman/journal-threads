interface TagBadgeProps {
  tag: string;
  onClick?: () => void;
  active?: boolean;
  removable?: boolean;
  onRemove?: () => void;
}

export function TagBadge({
  tag,
  onClick,
  active,
  removable,
  onRemove,
}: TagBadgeProps) {
  return (
    <span
      onClick={onClick}
      className={[
        "inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs border transition-all select-none",
        active
          ? "bg-foreground text-background border-foreground"
          : "bg-accent text-muted-foreground border-border",
        onClick
          ? "cursor-pointer hover:border-foreground/40 hover:text-foreground"
          : "",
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
