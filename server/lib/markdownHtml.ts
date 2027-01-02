function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function consoleHref(text: string, href: string): string {
  const label = text.replace(/<[^>]+>/g, "").trim().toLowerCase();
  const target = href.replace(/\/+$/, "") || "/";
  const pointsHome = target === "/" || target === "https://halogate.io" || target === "http://halogate.io";
  if (pointsHome && (label === "console" || label.startsWith("open the console"))) {
    return "/console";
  }
  return href;
}

function renderInline(value: string): string {
  let html = escapeHtml(value);
  const codes: string[] = [];
  html = html.replace(/`([^`]+)`/g, (_match, code) => {
    const index = codes.length;
    codes.push(`<code>${code}</code>`);
    return `@@HALOGATECODE${index}@@`;
  });
  const links: string[] = [];
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g, (_match, text, href) => {
    const index = links.length;
    links.push(`<a href="${consoleHref(text, href)}">${text}</a>`);
    return `@@HALOGATELINK${index}@@`;
  });
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/_([^_]+)_/g, "<em>$1</em>");
  html = html.replace(/@@HALOGATELINK(\d+)@@/g, (_match, index) => links[Number(index)] ?? "");
  html = html.replace(/@@HALOGATECODE(\d+)@@/g, (_match, index) => codes[Number(index)] ?? "");
  return html;
}

export function markdownToHtml(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let listType: "ul" | "ol" | null = null;
  let inCode = false;
  let inTable = false;
  let paragraph: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    out.push(`<p>${renderInline(paragraph.join(" "))}</p>`);
    paragraph = [];
  };
  const closeList = () => {
    if (!listType) return;
    out.push(listType === "ul" ? "</ul>" : "</ol>");
    listType = null;
  };
  const closeTable = () => {
    if (!inTable) return;
    out.push("</tbody></table>");
    inTable = false;
  };
  const splitRow = (line: string) =>
    line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => cell.trim());

  for (const raw of lines) {
    const line = raw.replace(/\t/g, "  ");
    if (line.startsWith("```")) {
      flushParagraph();
      closeList();
      closeTable();
      if (inCode) {
        out.push("</code></pre>");
        inCode = false;
      } else {
        out.push("<pre><code>");
        inCode = true;
      }
      continue;
    }
    if (inCode) {
      out.push(`${escapeHtml(raw)}\n`);
      continue;
    }
    if (/^\s*$/.test(line)) {
      flushParagraph();
      closeList();
      closeTable();
      continue;
    }
    if (/^---+$/.test(line.trim())) {
      flushParagraph();
      closeList();
      closeTable();
      out.push("<hr />");
      continue;
    }
    if (/^\s*\|.+\|\s*$/.test(line)) {
      flushParagraph();
      closeList();
      const cells = splitRow(line);
      if (cells.every((cell) => /^:?-{3,}:?$/.test(cell))) continue;
      if (!inTable) {
        out.push("<table><thead><tr>");
        out.push(cells.map((cell) => `<th>${renderInline(cell)}</th>`).join(""));
        out.push("</tr></thead><tbody>");
        inTable = true;
      } else {
        out.push(`<tr>${cells.map((cell) => `<td>${renderInline(cell)}</td>`).join("")}</tr>`);
      }
      continue;
    }
    closeTable();
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      flushParagraph();
      closeList();
      closeTable();
      const level = heading[1].length;
      out.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
      continue;
    }
    const unordered = /^\s*[-*]\s+(.*)$/.exec(line);
    if (unordered) {
      flushParagraph();
      closeTable();
      if (listType !== "ul") {
        closeList();
        out.push("<ul>");
        listType = "ul";
      }
      out.push(`<li>${renderInline(unordered[1])}</li>`);
      continue;
    }
    const ordered = /^\s*\d+\.\s+(.*)$/.exec(line);
    if (ordered) {
      flushParagraph();
      closeTable();
      if (listType !== "ol") {
        closeList();
        out.push("<ol>");
        listType = "ol";
      }
      out.push(`<li>${renderInline(ordered[1])}</li>`);
      continue;
    }
    closeList();
    closeTable();
    paragraph.push(line.trim());
  }
  flushParagraph();
  closeList();
  closeTable();
  if (inCode) out.push("</code></pre>");
  return out.join("\n");
}

export function firstHeading(markdown: string): string {
  const match = markdown.match(/^#\s+(.+)$/m);
  return match?.[1]?.trim() || "Halogate";
}

export function firstParagraph(markdown: string): string {
  const blocks = markdown.replace(/\r\n/g, "\n").split(/\n\s*\n/);
  for (const block of blocks) {
    const text = block
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => {
        if (!line || line.startsWith("#") || line.startsWith("---") || line.startsWith("**") || line.startsWith("_") || line.startsWith("-") || /^\d+\./.test(line)) {
          return false;
        }
        return !/^(Published|Publication Date|Reading Time|Read time|Author|Category|Keywords|Summary)\b/i.test(line);
      })
      .join(" ")
      .replace(/[*_`]/g, "")
      .trim();
    if (text.length > 40 && !/^Developed in collaboration/i.test(text)) return text.slice(0, 180);
  }
  return "Halogate research on agent spend control and cryptographic receipts.";
}
