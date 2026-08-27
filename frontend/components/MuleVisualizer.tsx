"use client";

import { useEffect, useRef } from "react";
import type { P2PGraph } from "@/types";

const COLOR: Record<string, string> = {
  sender: "#3b82f6",
  mule: "#f59e0b",
  sink: "#ef4444",
  intermediary: "#94a3b8",
  unknown: "#64748b",
};

export function MuleVisualizer({ graph }: { graph: P2PGraph }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let disposed = false;
    let cy: { destroy: () => void } | null = null;

    void import("cytoscape").then(({ default: cytoscape }) => {
      if (disposed || !ref.current) return;
      cy = cytoscape({
        container: ref.current,
        elements: [
          ...graph.nodes.map((n) => ({
            data: { id: n.id, label: `${n.label}\n${n.detail ?? ""}`.trim(), kind: n.kind },
          })),
          ...graph.edges.map((e) => ({
            data: { id: e.id, source: e.source, target: e.target, label: e.label ?? "" },
          })),
        ],
        style: [
          {
            selector: "node",
            style: {
              label: "data(label)",
              color: "#e2e8f0",
              "background-color": "#1e293b",
              "border-width": 2,
              "border-color": "#334155",
              "text-wrap": "wrap",
              "text-max-width": "120px",
              "font-size": 10,
              "text-valign": "center",
              width: 96,
              height: 96,
              shape: "round-rectangle",
            },
          },
          {
            selector: "node[kind = 'sender']",
            style: { "border-color": COLOR.sender, "background-color": "#172554" },
          },
          {
            selector: "node[kind = 'mule']",
            style: { "border-color": COLOR.mule, "background-color": "#451a03" },
          },
          {
            selector: "node[kind = 'sink']",
            style: { "border-color": COLOR.sink, "background-color": "#450a0a" },
          },
          {
            selector: "edge",
            style: {
              width: 2,
              "line-color": "#334155",
              "target-arrow-color": "#334155",
              "target-arrow-shape": "triangle",
              "curve-style": "bezier",
              label: "data(label)",
              color: "#94a3b8",
              "font-size": 9,
              "text-rotation": "autorotate",
            },
          },
        ],
        layout: { name: "breadthfirst", directed: true, padding: 24, spacingFactor: 1.35 },
        userZoomingEnabled: true,
        userPanningEnabled: true,
      });
    });

    return () => {
      disposed = true;
      cy?.destroy();
    };
  }, [graph]);

  return <div ref={ref} className="h-[320px] w-full overflow-hidden rounded-lg border border-slate-800 bg-slate-950" />;
}
