export type Block =
  | { type: "heading"; text: string }
  | { type: "list"; items: string[] }
  | { type: "paragraph"; text: string };

// Turns the owner's plain text into blocks. No HTML is ever produced here.
export function parseBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  let list: string[] = [];

  const flush = () => {
    if (para.length) blocks.push({ type: "paragraph", text: para.join("\n") });
    if (list.length) blocks.push({ type: "list", items: list });
    para = [];
    list = [];
  };

  for (const raw of text.replace(/\r\n/g, "\n").split("\n")) {
    const line = raw.trim();
    if (line === "") {
      flush();
    } else if (line.startsWith("## ")) {
      flush();
      blocks.push({ type: "heading", text: line.slice(3).trim() });
    } else if (line.startsWith("- ")) {
      if (para.length) flush();
      list.push(line.slice(2).trim());
    } else {
      if (list.length) flush();
      para.push(line);
    }
  }
  flush();
  return blocks;
}

// Replaces {{name}}, {{phone}}, ... Unknown placeholders are left as they are.
export function fillPlaceholders(
  text: string,
  vars: Record<string, string | null | undefined>,
): string {
  return text.replace(/\{\{(\w+)\}\}/g, (match, key: string) =>
    key in vars ? (vars[key] ?? "") : match,
  );
}
