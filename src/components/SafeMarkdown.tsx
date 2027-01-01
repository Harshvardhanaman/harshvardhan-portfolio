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

/** Linear inline tokenizer supporting `code`, **bold**, *italic*, and [label](url). */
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
    // Inline code
    if (text[i] === "`") {
      const end = text.indexOf("`", i + 1);
      if (end !== -1) {
        flushPlain();
        nodes.push(
          <code
            key={`${keyPrefix}-c-${tokenIdx++}`}
            className="border border-[var(--line)] bg-[var(--surface-elevated)] px-1.5 py-0.5 font-mono text-[0.88em] text-[var(--accent)]"
          >
            {text.slice(i + 1, end)}
          </code>
        );
        i = end + 1;
        continue;
      }
    }

    // Bold (**text**)
    if (text[i] === "*" && text[i + 1] === "*") {
      const end = text.indexOf("**", i + 2);
      if (end !== -1 && end > i + 2) {
        flushPlain();
        nodes.push(
          <strong key={`${keyPrefix}-b-${tokenIdx++}`} className="font-semibold text-[var(--ink)]">
            {renderInline(text.slice(i + 2, end), `${keyPrefix}-b${tokenIdx}`)}
          </strong>
        );
        i = end + 2;
        continue;
      }
    }

    // Italic (*text*)
    if (text[i] === "*" && text[i + 1] !== " ") {
      const end = text.indexOf("*", i + 1);
      if (end !== -1 && end > i + 1) {
        flushPlain();
        nodes.push(
          <em key={`${keyPrefix}-i-${tokenIdx++}`} className="italic text-[var(--ink)]">
            {text.slice(i + 1, end)}
          </em>
        );
        i = end + 1;
        continue;
      }
    }

    // Markdown link [label](url)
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
                <Link
                  key={`${keyPrefix}-l-${tokenIdx++}`}
                  href={href}
                  className="border-b border-[var(--accent)] text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                >
                  {label}
                </Link>
              );
            } else {
              nodes.push(
                <a
                  key={`${keyPrefix}-l-${tokenIdx++}`}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="border-b border-[var(--accent)] text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                >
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
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push(
        <pre
          key={`pre-${blocks.length}`}
          className="overflow-x-auto border border-[var(--line)] bg-[var(--bg-soft)] p-5 font-mono text-[13.5px] leading-relaxed text-[#e8e8e8]"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      continue;
    }

    // Headings
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const body = headingMatch[2];
      if (level <= 2) {
        blocks.push(
          <h2
            key={`h2-${blocks.length}`}
            className="font-display pt-4 text-3xl uppercase tracking-[0.04em] text-[var(--ink)]"
          >
            {renderInline(body, `h2-${blocks.length}`)}
          </h2>
        );
      } else {
        blocks.push(
          <h3
            key={`h3-${blocks.length}`}
            className="font-display pt-2 text-2xl uppercase tracking-[0.04em] text-[var(--ink)]"
          >
            {renderInline(body, `h3-${blocks.length}`)}
          </h3>
        );
      }
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push(
        <blockquote
          key={`q-${blocks.length}`}
          className="border-l-2 border-[var(--accent)] pl-5 text-[16px] italic leading-relaxed text-[var(--ink-muted)]"
        >
          {renderInline(quoteLines.join(" "), `q-${blocks.length}`)}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${blocks.length}`} className="list-disc space-y-2 pl-6 text-[var(--ink-muted)]">
          {items.map((entry, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInline(entry, `ul-${blocks.length}-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${blocks.length}`} className="list-decimal space-y-2 pl-6 text-[var(--ink-muted)]">
          {items.map((entry, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInline(entry, `ol-${blocks.length}-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (join contiguous plain lines)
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
      <p key={`p-${blocks.length}`} className="text-[16px] leading-[1.82] text-[var(--ink-muted)]">
        {renderInline(paraLines.join(" "), `p-${blocks.length}`)}
      </p>
    );
  }

  return <div className="space-y-5">{blocks}</div>;
}
