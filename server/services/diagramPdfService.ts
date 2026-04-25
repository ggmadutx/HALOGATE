import PDFDocument from "pdfkit";
import crypto from "crypto";

const COLORS = {
  navyHeader: "#1a1a2e",
  primaryAccent: "#4f46e5",
  mutedText: "#6b7280",
  darkText: "#1f2937",
  white: "#ffffff",
  lightBg: "#f9fafb",
  border: "#e5e7eb",
};

const NODE_COLORS: Record<string, string> = {
  dataFlow: "#dbeafe",
  workflow: "#fef3c7",
  risk: "#fee2e2",
  compliance: "#d1fae5",
  generic: "#f3f4f6",
};

const NODE_BORDER_COLORS: Record<string, string> = {
  dataFlow: "#93c5fd",
  workflow: "#fcd34d",
  risk: "#fca5a5",
  compliance: "#6ee7b7",
  generic: "#d1d5db",
};

const GENERATOR_VERSION = "1.0.0";
const PAGE_MARGIN = 50;

interface DiagramPdfParams {
  diagram: {
    id: string;
    name: string;
    type: string;
    description: string | null;
    orgProfileId: string;
    createdAt: Date;
    updatedAt: Date | null;
  };
  nodes: Array<{
    id: string;
    type: string;
    data: any;
    positionX: number;
    positionY: number;
  }>;
  edges: Array<{
    id: string;
    sourceNodeId: string;
    targetNodeId: string;
    label: string | null;
    type: string | null;
  }>;
}

function computeContentHash(params: DiagramPdfParams, generatedAt: string): string {
  const hashInput = {
    diagramId: params.diagram.id,
    diagramName: params.diagram.name,
    diagramType: params.diagram.type,
    nodes: [...params.nodes].sort((a, b) => a.id.localeCompare(b.id)),
    edges: [...params.edges].sort((a, b) => a.id.localeCompare(b.id)),
    generatedAt,
  };
  return crypto.createHash("sha256").update(JSON.stringify(hashInput)).digest("hex");
}

function getNodeLabel(node: { data: any; type: string }): string {
  if (node.data?.label) return node.data.label;
  if (node.data?.name) return node.data.name;
  return node.type || "Node";
}

function getNodeDescription(node: { data: any }): string {
  if (node.data?.description) return node.data.description;
  return "";
}

function getNodeColor(type: string): string {
  return NODE_COLORS[type] || NODE_COLORS.generic;
}

function getNodeBorderColor(type: string): string {
  return NODE_BORDER_COLORS[type] || NODE_BORDER_COLORS.generic;
}

function formatDiagramType(type: string): string {
  return type
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

export async function generateDiagramPdf(
  params: DiagramPdfParams,
): Promise<{ buffer: Buffer; hash: string; filename: string }> {
  const generatedAt = new Date().toISOString();
  const contentHash = computeContentHash(params, generatedAt);
  const { diagram, nodes, edges } = params;

  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: PAGE_MARGIN, bottom: PAGE_MARGIN, left: PAGE_MARGIN, right: PAGE_MARGIN },
        bufferPages: true,
        info: {
          Title: `${diagram.name} - Compliance Diagram`,
          Author: "Halogate Compliance Platform",
          Subject: `Diagram Export - ${diagram.type}`,
          Creator: `Halogate Diagram PDF Generator v${GENERATOR_VERSION}`,
        },
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => {
        const buffer = Buffer.concat(chunks);
        const safeName = diagram.name.replace(/[^a-zA-Z0-9-_]/g, "_").toLowerCase();
        const filename = `${safeName}_diagram_${Date.now()}.pdf`;
        resolve({ buffer, hash: contentHash, filename });
      });
      doc.on("error", reject);

      const pageWidth = doc.page.width;
      const contentWidth = pageWidth - PAGE_MARGIN * 2;

      renderCoverPage(doc, diagram, generatedAt, contentHash, contentWidth, pageWidth);

      doc.addPage();
      renderDiagramContent(doc, nodes, edges, contentWidth, pageWidth);

      doc.addPage();
      renderEvidenceFooter(
        doc,
        contentHash,
        generatedAt,
        nodes.length,
        edges.length,
        contentWidth,
        pageWidth,
      );

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

function renderCoverPage(
  doc: PDFKit.PDFDocument,
  diagram: DiagramPdfParams["diagram"],
  generatedAt: string,
  contentHash: string,
  contentWidth: number,
  pageWidth: number,
) {
  const headerHeight = 120;
  doc.rect(0, 0, pageWidth, headerHeight).fill(COLORS.navyHeader);

  doc
    .fontSize(28)
    .fillColor(COLORS.white)
    .font("Helvetica-Bold")
    .text("HALOGATE", PAGE_MARGIN, 35, { width: contentWidth });

  doc
    .fontSize(11)
    .fillColor("#a0aec0")
    .font("Helvetica")
    .text("Compliance Diagram Export", PAGE_MARGIN, 70, { width: contentWidth });

  doc
    .fontSize(9)
    .fillColor("#718096")
    .text("Evidence-Grade Document with Cryptographic Hash Verification", PAGE_MARGIN, 88, {
      width: contentWidth,
    });

  let y = headerHeight + 50;

  doc
    .fontSize(24)
    .fillColor(COLORS.darkText)
    .font("Helvetica-Bold")
    .text(diagram.name, PAGE_MARGIN, y, { width: contentWidth });

  y += 40;

  const typeLabel = formatDiagramType(diagram.type);
  const badgeWidth = doc.widthOfString(typeLabel) + 24;
  doc.roundedRect(PAGE_MARGIN, y, badgeWidth, 26, 4).fill(COLORS.primaryAccent);

  doc
    .fontSize(10)
    .fillColor(COLORS.white)
    .font("Helvetica-Bold")
    .text(typeLabel, PAGE_MARGIN + 12, y + 7);

  y += 50;

  if (diagram.description) {
    doc
      .fontSize(12)
      .fillColor(COLORS.mutedText)
      .font("Helvetica")
      .text(diagram.description, PAGE_MARGIN, y, { width: contentWidth, lineGap: 4 });
    y = doc.y + 30;
  }

  doc
    .moveTo(PAGE_MARGIN, y)
    .lineTo(PAGE_MARGIN + contentWidth, y)
    .strokeColor(COLORS.border)
    .lineWidth(1)
    .stroke();

  y += 25;

  const details = [
    { label: "Generation Timestamp", value: generatedAt },
    { label: "Organization ID", value: diagram.orgProfileId },
    { label: "Diagram ID", value: diagram.id },
    { label: "Created", value: diagram.createdAt.toISOString() },
  ];

  if (diagram.updatedAt) {
    details.push({ label: "Last Updated", value: diagram.updatedAt.toISOString() });
  }

  for (const detail of details) {
    doc
      .fontSize(9)
      .fillColor(COLORS.mutedText)
      .font("Helvetica-Bold")
      .text(detail.label, PAGE_MARGIN, y, { continued: true })
      .font("Helvetica")
      .fillColor(COLORS.darkText)
      .text(`  ${detail.value}`);
    y += 18;
  }

  y += 20;

  doc.rect(PAGE_MARGIN, y, contentWidth, 80).fillColor("#f0f0ff").fill();

  doc.rect(PAGE_MARGIN, y, 4, 80).fillColor(COLORS.primaryAccent).fill();

  doc
    .fontSize(11)
    .fillColor(COLORS.primaryAccent)
    .font("Helvetica-Bold")
    .text("Evidence Hash (SHA-256)", PAGE_MARGIN + 16, y + 12);

  doc
    .fontSize(9)
    .fillColor(COLORS.darkText)
    .font("Courier")
    .text(contentHash, PAGE_MARGIN + 16, y + 32, { width: contentWidth - 32 });

  doc
    .fontSize(8)
    .fillColor(COLORS.mutedText)
    .font("Helvetica")
    .text(
      "This hash can be used to verify the integrity of this document. Any modification to the diagram data will produce a different hash value.",
      PAGE_MARGIN + 16,
      y + 52,
      { width: contentWidth - 32 },
    );

  y += 100;

  doc
    .fontSize(9)
    .fillColor(COLORS.mutedText)
    .font("Helvetica-Bold")
    .text("Hash Verification Instructions", PAGE_MARGIN, y);

  y += 16;

  const instructions = [
    "1. Extract the diagram data (nodes, edges, metadata) from the source system.",
    "2. Sort nodes and edges arrays by their respective IDs.",
    "3. Construct the hash input object: { diagramId, diagramName, diagramType, nodes, edges, generatedAt }.",
    "4. Compute SHA-256 of JSON.stringify(hashInput).",
    "5. Compare the resulting hash with the Evidence Hash shown above.",
    "6. A matching hash confirms the document has not been tampered with.",
  ];

  for (const instruction of instructions) {
    doc
      .fontSize(8)
      .fillColor(COLORS.mutedText)
      .font("Helvetica")
      .text(instruction, PAGE_MARGIN + 10, y, { width: contentWidth - 20 });
    y += 14;
  }
}

function renderDiagramContent(
  doc: PDFKit.PDFDocument,
  nodes: DiagramPdfParams["nodes"],
  edges: DiagramPdfParams["edges"],
  contentWidth: number,
  pageWidth: number,
) {
  doc
    .fontSize(16)
    .fillColor(COLORS.darkText)
    .font("Helvetica-Bold")
    .text("Diagram Content", PAGE_MARGIN, PAGE_MARGIN);

  doc
    .moveTo(PAGE_MARGIN, PAGE_MARGIN + 24)
    .lineTo(PAGE_MARGIN + contentWidth, PAGE_MARGIN + 24)
    .strokeColor(COLORS.border)
    .lineWidth(1)
    .stroke();

  let y = PAGE_MARGIN + 40;

  if (nodes.length > 0) {
    doc
      .fontSize(13)
      .fillColor(COLORS.primaryAccent)
      .font("Helvetica-Bold")
      .text("Visual Layout", PAGE_MARGIN, y);

    y += 25;

    y = renderNodeDiagram(doc, nodes, edges, y, contentWidth);

    y += 20;
  }

  if (y > 680) {
    doc.addPage();
    y = PAGE_MARGIN;
  }

  if (edges.length > 0) {
    doc
      .fontSize(13)
      .fillColor(COLORS.primaryAccent)
      .font("Helvetica-Bold")
      .text("Connections", PAGE_MARGIN, y);

    y += 22;

    const nodeMap = new Map(nodes.map((n) => [n.id, n]));

    for (const edge of edges) {
      if (y > 740) {
        doc.addPage();
        y = PAGE_MARGIN;
      }

      const sourceNode = nodeMap.get(edge.sourceNodeId);
      const targetNode = nodeMap.get(edge.targetNodeId);
      const sourceLabel = sourceNode ? getNodeLabel(sourceNode) : edge.sourceNodeId;
      const targetLabel = targetNode ? getNodeLabel(targetNode) : edge.targetNodeId;
      const edgeLabel = edge.label ? ` [${edge.label}]` : "";

      doc
        .fontSize(9)
        .fillColor(COLORS.darkText)
        .font("Helvetica")
        .text(`${sourceLabel}  →  ${targetLabel}${edgeLabel}`, PAGE_MARGIN + 10, y, {
          width: contentWidth - 20,
        });

      y += 16;
    }

    y += 15;
  }

  if (y > 680) {
    doc.addPage();
    y = PAGE_MARGIN;
  }

  if (nodes.length > 0) {
    doc
      .fontSize(13)
      .fillColor(COLORS.primaryAccent)
      .font("Helvetica-Bold")
      .text("Node Details", PAGE_MARGIN, y);

    y += 22;

    const colWidths = {
      id: contentWidth * 0.2,
      label: contentWidth * 0.25,
      type: contentWidth * 0.15,
      description: contentWidth * 0.4,
    };

    doc.rect(PAGE_MARGIN, y, contentWidth, 22).fill(COLORS.navyHeader);

    doc.fontSize(8).fillColor(COLORS.white).font("Helvetica-Bold");

    let colX = PAGE_MARGIN + 8;
    doc.text("ID", colX, y + 7, { width: colWidths.id - 16 });
    colX += colWidths.id;
    doc.text("Label", colX, y + 7, { width: colWidths.label - 8 });
    colX += colWidths.label;
    doc.text("Type", colX, y + 7, { width: colWidths.type - 8 });
    colX += colWidths.type;
    doc.text("Description", colX, y + 7, { width: colWidths.description - 8 });

    y += 22;

    for (let i = 0; i < nodes.length; i++) {
      if (y > 740) {
        doc.addPage();
        y = PAGE_MARGIN;
      }

      const node = nodes[i];
      const label = getNodeLabel(node);
      const description = getNodeDescription(node);
      const rowHeight = 20;

      if (i % 2 === 0) {
        doc.rect(PAGE_MARGIN, y, contentWidth, rowHeight).fill(COLORS.lightBg);
      }

      doc.fontSize(7).fillColor(COLORS.darkText).font("Helvetica");

      colX = PAGE_MARGIN + 8;
      doc.text(node.id.substring(0, 12) + "...", colX, y + 6, { width: colWidths.id - 16 });
      colX += colWidths.id;
      doc.text(label, colX, y + 6, { width: colWidths.label - 8 });
      colX += colWidths.label;
      doc.text(node.type, colX, y + 6, { width: colWidths.type - 8 });
      colX += colWidths.type;
      doc.text(description || "-", colX, y + 6, { width: colWidths.description - 8 });

      y += rowHeight;
    }
  }
}

function renderNodeDiagram(
  doc: PDFKit.PDFDocument,
  nodes: DiagramPdfParams["nodes"],
  edges: DiagramPdfParams["edges"],
  startY: number,
  contentWidth: number,
): number {
  if (nodes.length === 0) return startY;

  const diagramAreaHeight = Math.min(350, 80 + nodes.length * 30);
  const diagramAreaWidth = contentWidth;

  doc.rect(PAGE_MARGIN, startY, diagramAreaWidth, diagramAreaHeight).fillColor("#fafafa").fill();

  doc
    .rect(PAGE_MARGIN, startY, diagramAreaWidth, diagramAreaHeight)
    .strokeColor(COLORS.border)
    .lineWidth(0.5)
    .stroke();

  const minX = Math.min(...nodes.map((n) => n.positionX));
  const maxX = Math.max(...nodes.map((n) => n.positionX));
  const minY = Math.min(...nodes.map((n) => n.positionY));
  const maxY = Math.max(...nodes.map((n) => n.positionY));

  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;

  const padding = 60;
  const nodeWidth = 120;
  const nodeHeight = 40;

  const scaleX = (diagramAreaWidth - padding * 2 - nodeWidth) / rangeX;
  const scaleY = (diagramAreaHeight - padding * 2 - nodeHeight) / rangeY;

  const nodePositions = new Map<string, { x: number; y: number }>();

  for (const node of nodes) {
    const x = PAGE_MARGIN + padding + (node.positionX - minX) * scaleX;
    const y = startY + padding + (node.positionY - minY) * scaleY;
    nodePositions.set(node.id, { x, y });
  }

  for (const edge of edges) {
    const sourcePos = nodePositions.get(edge.sourceNodeId);
    const targetPos = nodePositions.get(edge.targetNodeId);
    if (!sourcePos || !targetPos) continue;

    const sx = sourcePos.x + nodeWidth / 2;
    const sy = sourcePos.y + nodeHeight / 2;
    const tx = targetPos.x + nodeWidth / 2;
    const ty = targetPos.y + nodeHeight / 2;

    doc.moveTo(sx, sy).lineTo(tx, ty).strokeColor("#94a3b8").lineWidth(1).stroke();

    const angle = Math.atan2(ty - sy, tx - sx);
    const arrowLen = 8;
    const ax = tx - (nodeWidth / 2) * Math.cos(angle);
    const ay = ty - (nodeHeight / 2) * Math.sin(angle);

    doc.save();
    doc
      .moveTo(ax, ay)
      .lineTo(
        ax - arrowLen * Math.cos(angle - Math.PI / 6),
        ay - arrowLen * Math.sin(angle - Math.PI / 6),
      )
      .lineTo(
        ax - arrowLen * Math.cos(angle + Math.PI / 6),
        ay - arrowLen * Math.sin(angle + Math.PI / 6),
      )
      .closePath()
      .fill("#94a3b8");
    doc.restore();

    if (edge.label) {
      const midX = (sx + tx) / 2;
      const midY = (sy + ty) / 2;
      doc
        .fontSize(6)
        .fillColor(COLORS.mutedText)
        .font("Helvetica")
        .text(edge.label, midX - 30, midY - 4, { width: 60, align: "center" });
    }
  }

  for (const node of nodes) {
    const pos = nodePositions.get(node.id);
    if (!pos) continue;

    const fillColor = getNodeColor(node.type);
    const borderColor = getNodeBorderColor(node.type);
    const label = getNodeLabel(node);

    doc.roundedRect(pos.x, pos.y, nodeWidth, nodeHeight, 6).fillAndStroke(fillColor, borderColor);

    doc
      .fontSize(8)
      .fillColor(COLORS.darkText)
      .font("Helvetica-Bold")
      .text(label, pos.x + 6, pos.y + 8, {
        width: nodeWidth - 12,
        height: 14,
        ellipsis: true,
      });

    doc
      .fontSize(6)
      .fillColor(COLORS.mutedText)
      .font("Helvetica")
      .text(node.type, pos.x + 6, pos.y + 24, {
        width: nodeWidth - 12,
        height: 10,
      });
  }

  return startY + diagramAreaHeight;
}

function renderEvidenceFooter(
  doc: PDFKit.PDFDocument,
  contentHash: string,
  generatedAt: string,
  nodeCount: number,
  edgeCount: number,
  contentWidth: number,
  pageWidth: number,
) {
  const footerHeaderHeight = 60;
  doc.rect(0, 0, pageWidth, footerHeaderHeight).fill(COLORS.navyHeader);

  doc
    .fontSize(18)
    .fillColor(COLORS.white)
    .font("Helvetica-Bold")
    .text("Evidence Verification", PAGE_MARGIN, 20, { width: contentWidth });

  let y = footerHeaderHeight + 40;

  doc.rect(PAGE_MARGIN, y, contentWidth, 70).fillColor("#f0f0ff").fill();

  doc.rect(PAGE_MARGIN, y, 4, 70).fillColor(COLORS.primaryAccent).fill();

  doc
    .fontSize(11)
    .fillColor(COLORS.primaryAccent)
    .font("Helvetica-Bold")
    .text("Evidence Hash (SHA-256)", PAGE_MARGIN + 16, y + 12);

  doc
    .fontSize(10)
    .fillColor(COLORS.darkText)
    .font("Courier")
    .text(contentHash, PAGE_MARGIN + 16, y + 32, { width: contentWidth - 32 });

  doc
    .fontSize(8)
    .fillColor(COLORS.mutedText)
    .font("Helvetica")
    .text(
      "Cryptographic fingerprint of all diagram data at time of generation",
      PAGE_MARGIN + 16,
      y + 52,
      { width: contentWidth - 32 },
    );

  y += 90;

  doc
    .fontSize(13)
    .fillColor(COLORS.darkText)
    .font("Helvetica-Bold")
    .text("Generation Metadata", PAGE_MARGIN, y);

  y += 25;

  const metadata = [
    { label: "Timestamp", value: generatedAt },
    { label: "Generator Version", value: `Halogate Diagram PDF Generator v${GENERATOR_VERSION}` },
    { label: "Node Count", value: nodeCount.toString() },
    { label: "Edge Count", value: edgeCount.toString() },
    { label: "Hash Algorithm", value: "SHA-256" },
    { label: "Document Format", value: "PDF/A4" },
  ];

  for (const item of metadata) {
    doc
      .fontSize(9)
      .fillColor(COLORS.mutedText)
      .font("Helvetica-Bold")
      .text(`${item.label}:`, PAGE_MARGIN + 10, y, { continued: true })
      .font("Helvetica")
      .fillColor(COLORS.darkText)
      .text(`  ${item.value}`);
    y += 18;
  }

  y += 30;

  doc
    .moveTo(PAGE_MARGIN, y)
    .lineTo(PAGE_MARGIN + contentWidth, y)
    .strokeColor(COLORS.border)
    .lineWidth(1)
    .stroke();

  y += 20;

  doc
    .fontSize(10)
    .fillColor(COLORS.darkText)
    .font("Helvetica-Bold")
    .text(
      "This document was automatically generated by Halogate Compliance Platform",
      PAGE_MARGIN,
      y,
      {
        width: contentWidth,
        align: "center",
      },
    );

  y += 30;

  doc.rect(PAGE_MARGIN, y, contentWidth, 60).fillColor("#fff5f5").fill();

  doc.rect(PAGE_MARGIN, y, contentWidth, 60).strokeColor("#feb2b2").lineWidth(0.5).stroke();

  doc
    .fontSize(9)
    .fillColor("#c53030")
    .font("Helvetica-Bold")
    .text("Tamper-Evident Notice", PAGE_MARGIN + 16, y + 10, { width: contentWidth - 32 });

  doc
    .fontSize(8)
    .fillColor("#742a2a")
    .font("Helvetica")
    .text(
      "This document contains a cryptographic hash that serves as a digital fingerprint of the diagram data at the time of export. " +
        "Any modification to the source data will result in a different hash value, indicating the document has been altered. " +
        "For audit purposes, retain this document alongside the original diagram data for independent verification.",
      PAGE_MARGIN + 16,
      y + 26,
      { width: contentWidth - 32, lineGap: 2 },
    );
}
