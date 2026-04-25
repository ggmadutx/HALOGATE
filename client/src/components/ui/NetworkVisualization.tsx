import { useState } from "react";

interface Node {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
}

interface Connection {
  from: number;
  to: number;
}

export function NetworkVisualization({ className = "" }: { className?: string }) {
  const [nodes] = useState<Node[]>(() => {
    const result: Node[] = [];
    for (let i = 0; i < 6; i++) {
      result.push({
        id: i,
        x: 10 + Math.random() * 80,
        y: 10 + Math.random() * 80,
        size: 3 + Math.random() * 3,
        delay: Math.random() * 4,
      });
    }
    return result;
  });

  const [connections] = useState<Connection[]>(() => {
    const result: Connection[] = [];
    nodes.forEach((node, i) => {
      const target = (i + 1) % nodes.length;
      if (target !== i) {
        result.push({ from: i, to: target });
      }
    });
    return result;
  });

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {/* Connection lines */}
      <svg className="absolute inset-0 w-full h-full">
        {connections.map((conn, i) => {
          const from = nodes[conn.from];
          const to = nodes[conn.to];
          return (
            <line
              key={i}
              x1={`${from.x}%`}
              y1={`${from.y}%`}
              x2={`${to.x}%`}
              y2={`${to.y}%`}
              stroke="rgba(20, 184, 166, 0.2)"
              strokeWidth="1"
            />
          );
        })}
      </svg>

      {/* Subtle static nodes */}
      {nodes.map((node) => (
        <div
          key={node.id}
          className="absolute rounded-full"
          style={{
            left: `${node.x}%`,
            top: `${node.y}%`,
            width: node.size * 1.5,
            height: node.size * 1.5,
            backgroundColor: "rgba(20, 184, 166, 0.3)",
            boxShadow: "0 0 8px rgba(20, 184, 166, 0.2)",
            transform: "translate(-50%, -50%)",
          }}
        />
      ))}

      {/* Moving data packets - reduced to 2 for subtlety */}
      {connections.slice(0, 2).map((conn, i) => {
        const from = nodes[conn.from];
        const to = nodes[conn.to];
        return (
          <div
            key={`packet-${i}`}
            className="absolute rounded-full"
            style={{
              width: 4,
              height: 4,
              backgroundColor: "rgba(100, 255, 218, 0.6)",
              boxShadow: "0 0 6px rgba(100, 255, 218, 0.3)",
              animation: `movePacket${i} ${5 + i * 2}s linear infinite`,
              animationDelay: `${i * 2}s`,
            }}
          />
        );
      })}

      <style>{`
        ${connections
          .slice(0, 2)
          .map((conn, i) => {
            const from = nodes[conn.from];
            const to = nodes[conn.to];
            return `
            @keyframes movePacket${i} {
              0% { left: ${from.x}%; top: ${from.y}%; opacity: 0; }
              15% { opacity: 0.6; }
              85% { opacity: 0.6; }
              100% { left: ${to.x}%; top: ${to.y}%; opacity: 0; }
            }
          `;
          })
          .join("\n")}
      `}</style>
    </div>
  );
}
