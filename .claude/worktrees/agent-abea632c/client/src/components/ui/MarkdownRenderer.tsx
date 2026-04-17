import { Link } from "wouter";
import { Separator } from "@/components/ui/separator";

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export function MarkdownRenderer({ content, className = "" }: MarkdownRendererProps) {
  const renderInlineFormatting = (text: string, keyPrefix: string): (string | JSX.Element)[] => {
    const parts: (string | JSX.Element)[] = [];
    let remaining = text;
    let partIndex = 0;

    while (remaining.length > 0) {
      const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
      const italicMatch = remaining.match(/(?<!\*)\*([^*]+?)\*(?!\*)/);
      const codeMatch = remaining.match(/`([^`]+)`/);
      const linkMatch = remaining.match(/\[([^\]]+)\]\(([^)]+)\)/);

      const matches = [
        { type: "bold", match: boldMatch, index: boldMatch?.index ?? Infinity },
        { type: "italic", match: italicMatch, index: italicMatch?.index ?? Infinity },
        { type: "code", match: codeMatch, index: codeMatch?.index ?? Infinity },
        { type: "link", match: linkMatch, index: linkMatch?.index ?? Infinity },
      ].filter(m => m.match !== null);

      if (matches.length === 0) {
        parts.push(remaining);
        break;
      }

      matches.sort((a, b) => a.index - b.index);
      const first = matches[0];

      if (first.index > 0) {
        parts.push(remaining.slice(0, first.index));
      }

      const key = `${keyPrefix}-${partIndex++}`;

      if (first.type === "bold" && first.match) {
        parts.push(
          <strong key={key} className="font-semibold">
            {renderInlineFormatting(first.match[1], `${key}-inner`)}
          </strong>
        );
        remaining = remaining.slice(first.index + first.match[0].length);
      } else if (first.type === "italic" && first.match) {
        parts.push(
          <em key={key} className="italic">
            {renderInlineFormatting(first.match[1], `${key}-inner`)}
          </em>
        );
        remaining = remaining.slice(first.index + first.match[0].length);
      } else if (first.type === "code" && first.match) {
        parts.push(
          <code key={key} className="px-1.5 py-0.5 bg-muted rounded text-sm font-mono">
            {first.match[1]}
          </code>
        );
        remaining = remaining.slice(first.index + first.match[0].length);
      } else if (first.type === "link" && first.match) {
        const [, linkText, href] = first.match;
        const isExternal = href.startsWith("http");
        parts.push(
          isExternal ? (
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline hover:text-primary/80"
            >
              {linkText}
            </a>
          ) : (
            <Link key={key} href={href}>
              <span className="text-primary underline cursor-pointer hover:text-primary/80">
                {linkText}
              </span>
            </Link>
          )
        );
        remaining = remaining.slice(first.index + first.match[0].length);
      } else {
        break;
      }
    }

    return parts;
  };

  const parseTableRows = (lines: string[], startIndex: number): { rows: string[][]; endIndex: number } => {
    const rows: string[][] = [];
    let i = startIndex;

    while (i < lines.length && lines[i].includes("|")) {
      const line = lines[i].trim();
      const isTableSeparator = line.startsWith("|") && 
                             line.endsWith("|") && 
                             line.split('').every(char => "|-:\t ".includes(char));
      if (isTableSeparator) {
        i++;
        continue;
      }
      const cells = line
        .split("|")
        .map(cell => cell.trim())
        .filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
      if (cells.length > 0) {
        rows.push(cells);
      }
      i++;
    }

    return { rows, endIndex: i };
  };

  const renderContent = () => {
    const lines = content.split("\n");
    const elements: JSX.Element[] = [];
    let i = 0;
    let listItems: JSX.Element[] = [];
    let listType: "ul" | "ol" | null = null;

    const flushList = () => {
      if (listItems.length > 0 && listType) {
        const ListTag = listType;
        elements.push(
          <ListTag
            key={`list-${elements.length}`}
            className={`my-2 ${listType === "ul" ? "list-disc" : "list-decimal"} list-inside space-y-1`}
          >
            {listItems}
          </ListTag>
        );
        listItems = [];
        listType = null;
      }
    };

    while (i < lines.length) {
      const line = lines[i];
      const trimmedLine = line.trim();

      if (trimmedLine.startsWith("|") && trimmedLine.endsWith("|")) {
        flushList();
        const { rows, endIndex } = parseTableRows(lines, i);
        if (rows.length > 0) {
          elements.push(
            <div key={`table-${i}`} className="my-4 overflow-x-auto">
              <table className="min-w-full border-collapse">
                <thead>
                  <tr className="border-b border-border">
                    {rows[0].map((cell, cellIdx) => (
                      <th
                        key={cellIdx}
                        className="px-3 py-2 text-left text-sm font-semibold text-foreground"
                      >
                        {renderInlineFormatting(cell, `th-${i}-${cellIdx}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(1).map((row, rowIdx) => (
                    <tr key={rowIdx} className="border-b border-border/50">
                      {row.map((cell, cellIdx) => (
                        <td
                          key={cellIdx}
                          className="px-3 py-2 text-sm text-muted-foreground"
                        >
                          {renderInlineFormatting(cell, `td-${i}-${rowIdx}-${cellIdx}`)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        i = endIndex;
        continue;
      }

      if (trimmedLine.match(/^#{1,6}\s/)) {
        flushList();
        const level = trimmedLine.match(/^(#{1,6})/)?.[1].length || 1;
        const text = trimmedLine.replace(/^#{1,6}\s/, "");
        const headingClasses: Record<number, string> = {
          1: "text-2xl font-bold mt-6 mb-3",
          2: "text-xl font-semibold mt-5 mb-2",
          3: "text-lg font-semibold mt-4 mb-2",
          4: "text-base font-semibold mt-3 mb-1",
          5: "text-sm font-semibold mt-2 mb-1",
          6: "text-sm font-medium mt-2 mb-1",
        };
        elements.push(
          <div key={`heading-${i}`} className={headingClasses[level]}>
            {renderInlineFormatting(text, `h-${i}`)}
          </div>
        );
        i++;
        continue;
      }

      if (trimmedLine.match(/^\d+\.\s+[A-Z]/)) {
        flushList();
        const text = trimmedLine;
        elements.push(
          <h3 key={`section-${i}`} className="text-lg font-semibold mt-6 mb-2">
            {renderInlineFormatting(text, `section-${i}`)}
          </h3>
        );
        i++;
        continue;
      }

      if (trimmedLine.startsWith("- ") || trimmedLine.startsWith("* ")) {
        if (listType !== "ul") {
          flushList();
          listType = "ul";
        }
        const text = trimmedLine.slice(2);
        listItems.push(
          <li key={`li-${i}`} className="text-sm text-muted-foreground">
            {renderInlineFormatting(text, `li-${i}`)}
          </li>
        );
        i++;
        continue;
      }

      if (trimmedLine.match(/^\d+\.\s/)) {
        if (listType !== "ol") {
          flushList();
          listType = "ol";
        }
        const text = trimmedLine.replace(/^\d+\.\s/, "");
        listItems.push(
          <li key={`li-${i}`} className="text-sm text-muted-foreground">
            {renderInlineFormatting(text, `li-${i}`)}
          </li>
        );
        i++;
        continue;
      }

      if (trimmedLine === "---" || trimmedLine === "***" || trimmedLine === "___") {
        flushList();
        elements.push(<Separator key={`sep-${i}`} className="my-4" />);
        i++;
        continue;
      }

      if (trimmedLine === "") {
        flushList();
        elements.push(<div key={`br-${i}`} className="h-2" />);
        i++;
        continue;
      }

      flushList();
      elements.push(
        <p key={`p-${i}`} className="text-sm text-muted-foreground mb-2 leading-relaxed">
          {renderInlineFormatting(trimmedLine, `p-${i}`)}
        </p>
      );
      i++;
    }

    flushList();
    return elements;
  };

  return (
    <div className={`prose prose-sm dark:prose-invert max-w-none ${className}`}>
      {renderContent()}
    </div>
  );
}
