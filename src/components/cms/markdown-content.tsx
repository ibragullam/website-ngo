import type { ReactNode } from "react";

import {parse} from "@/features/cms/blocks";
import {Blocks} from "./blocks";
function safeHref(value: string) {
  const href = value.trim();
  if (/[\\\s\x00-\x1f]/.test(href))return null;
  if (/^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(href)) return href;
  return null;
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(pattern);

  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const href = safeHref(link[2]);
      if (!href) return link[1];
      const external = /^https?:\/\//i.test(href);
      return (
        <a
          href={href}
          key={key}
          rel={external ? "noreferrer" : undefined}
          target={external ? "_blank" : undefined}
        >
          {link[1]}
        </a>
      );
    }
    return part;
  });
}

export function MarkdownContent({ content }: { content: string }) {
  const items=parse(content);return items?<Blocks items={items}/>:<PlainMarkdown content={content}/>;
}
export function PlainMarkdown({content}:{content:string}){
  const blocks = content.trim().split(/\n\s*\n/).filter(Boolean);

  return (
    <div className="cms-markdown">
      {blocks.map((block, index) => {
        const lines = block.split("\n");
        const heading = /^(#{1,3})\s+(.+)$/.exec(lines[0]);
        const listItems = lines.every((line) => /^[-*]\s+/.test(line));
        const orderedItems = lines.every((line) => /^\d+\.\s+/.test(line));

        if (heading && lines.length === 1) {
          const text = renderInline(heading[2], `heading-${index}`);
          if (heading[1].length === 1) return <h2 key={index}>{text}</h2>;
          if (heading[1].length === 2) return <h3 key={index}>{text}</h3>;
          return <h4 key={index}>{text}</h4>;
        }
        if (listItems) {
          return (
            <ul key={index}>
              {lines.map((line, itemIndex) => (
                <li key={itemIndex}>
                  {renderInline(line.replace(/^[-*]\s+/, ""), `list-${index}-${itemIndex}`)}
                </li>
              ))}
            </ul>
          );
        }
        if (orderedItems) {
          return (
            <ol key={index}>
              {lines.map((line, itemIndex) => (
                <li key={itemIndex}>
                  {renderInline(line.replace(/^\d+\.\s+/, ""), `ordered-${index}-${itemIndex}`)}
                </li>
              ))}
            </ol>
          );
        }
        return (
          <p key={index}>
            {renderInline(lines.join(" "), `paragraph-${index}`)}
          </p>
        );
      })}
    </div>
  );
}
