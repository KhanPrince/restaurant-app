import { parseBlocks } from "@/src/lib/page-format";

export default function PageBody({ text }: { text: string }) {
  return (
    <div className="space-y-4 text-base leading-relaxed text-slate-700">
      {parseBlocks(text).map((block, i) => {
        if (block.type === "heading") {
          return (
            <h2
              key={i}
              className="border-b border-slate-100 pt-5 pb-2 text-lg font-bold text-slate-900 first:pt-0"
            >
              {block.text}
            </h2>
          );
        }
        if (block.type === "list") {
          return (
            <ul
              key={i}
              className="list-disc space-y-2 pl-6 marker:text-blue-600"
            >
              {block.items.map((item, j) => (
                <li key={j} className="pl-1">
                  {item}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="whitespace-pre-line">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}
