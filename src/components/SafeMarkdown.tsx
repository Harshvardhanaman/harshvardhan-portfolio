import Link from "next/link";
import type { ReactNode } from "react";

function isSafeLink(url: string): boolean {
  const cleaned = url.trim();
  if (!cleaned) return false;
  if (cleaned.startsWith("/") && !cleaned.startsWith("//")) return true;
  try {
    const parsed = new URL(cleaned);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let i = 0;
  let plain = "";
  let tokenIdx = 0;

  const flushPlain = () => {
    if (plain) {
      nodes.push(plain);
      plain = "";
    }
  };

  while (i < text.length) {
    if (text[i] === "`") {
      const end = text.indexOf("`", i + 1);
      if (end !== -1) {
        flushPlain();
        nodes.push(
          <strong key={`${keyPrefix}-c-${tokenIdx++}`} className="font-semibold text-(--accent)">
            {text.slice(i + 1, end)}
          </strong>
        );
        i = end + 1;
        continue;
      }
    }

    if (text[i] === "*" && text[i + 1] === "*") {
      const end = text.indexOf("**", i + 2);
      if (end !== -1 && end > i + 2) {
        flushPlain();
        nodes.push(
          <strong key={`${keyPrefix}-b-${tokenIdx++}`} className="font-semibold text-(--ink)">
            {renderInline(text.slice(i + 2, end), `${keyPrefix}-b${tokenIdx}`)}
          </strong>
        );
        i = end + 2;
        continue;
      }
    }

    if (text[i] === "*" && text[i + 1] !== " ") {
      const end = text.indexOf("*", i + 1);
      if (end !== -1 && end > i + 1) {
        flushPlain();
        nodes.push(
          <em key={`${keyPrefix}-i-${tokenIdx++}`} className="italic text-(--ink)">
            {text.slice(i + 1, end)}
          </em>
        );
        i = end + 1;
        continue;
      }
    }

    if (text[i] === "[") {
      const closeBracket = text.indexOf("]", i + 1);
      if (closeBracket !== -1 && text[closeBracket + 1] === "(") {
        const closeParen = text.indexOf(")", closeBracket + 2);
        if (closeParen !== -1) {
          const label = text.slice(i + 1, closeBracket);
          const href = text.slice(closeBracket + 2, closeParen).trim();
          flushPlain();
          if (isSafeLink(href)) {
            if (href.startsWith("/")) {
              nodes.push(
                <Link key={`${keyPrefix}-l-${tokenIdx++}`} href={href} className="border-b border-(--accent) text-(--ink) transition-colors hover:text-(--accent)">
                  {label}
                </Link>
              );
            } else {
              nodes.push(
                <a key={`${keyPrefix}-l-${tokenIdx++}`} href={href} target="_blank" rel="noreferrer" className="border-b border-(--accent) text-(--ink) transition-colors hover:text-(--accent)">
                  {label}
                </a>
              );
            }
          } else {
            nodes.push(label);
          }
          i = closeParen + 1;
          continue;
        }
      }
    }

    plain += text[i];
    i += 1;
  }

  flushPlain();
  return nodes;
}

export function SafeMarkdown({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push(
        <pre key={`pre-${blocks.length}`} className="plate-muted t-body overflow-x-auto rounded-lg p-6 text-(--ink)">
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      continue;
    }

    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      blocks.push(
        <h2 key={`h2-${blocks.length}`} className="t-heading pt-6 text-(--ink)">
          {renderInline(headingMatch[2], `h2-${blocks.length}`)}
        </h2>
      );
      i += 1;
      continue;
    }

    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push(
        <blockquote key={`q-${blocks.length}`} className="plate-muted t-body rounded-lg border-l-2 border-(--accent) p-6 italic text-(--ink)">
          {renderInline(quoteLines.join(" "), `q-${blocks.length}`)}
        </blockquote>
      );
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${blocks.length}`} className="t-body list-disc space-y-2 pl-6 text-(--ink-muted)">
          {items.map((entry, idx) => (
            <li key={idx}>{renderInline(entry, `ul-${blocks.length}-${idx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${blocks.length}`} className="t-body list-decimal space-y-2 pl-6 text-(--ink-muted)">
          {items.map((entry, idx) => (
            <li key={idx}>{renderInline(entry, `ol-${blocks.length}-${idx}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("```") &&
      !/^(#{1,4})\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith(">") &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }

    blocks.push(
      <p key={`p-${blocks.length}`} className="t-body text-(--ink-muted)">
        {renderInline(paraLines.join(" "), `p-${blocks.length}`)}
      </p>
    );
  }

  return <div className="space-y-6">{blocks}</div>;
}
