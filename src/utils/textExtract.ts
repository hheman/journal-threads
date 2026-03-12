// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function extractText(blocks: any[]): string {
  if (!Array.isArray(blocks)) return "";
  return blocks
    .map((block) => {
      let text = "";
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if (Array.isArray(block.content)) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        text = block.content
          .map((c: { type: string; text?: string; content?: unknown[] }) => {
            if (c.type === "text") return c.text ?? "";
            if (c.type === "link" && Array.isArray(c.content))
              return extractText(c.content as never[]);
            return "";
          })
          .join("");
      }
      if (Array.isArray(block.children)) {
        text += " " + extractText(block.children);
      }
      return text;
    })
    .join(" ");
}
