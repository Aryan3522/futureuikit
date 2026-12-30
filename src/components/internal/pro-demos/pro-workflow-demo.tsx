"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Edit2,
  GitBranch,
  Maximize2,
  Minus,
  Play,
  Plus,
  Settings2,
  Sparkles,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { PreviewContainer, DEFAULT_COLORS } from "@/route-components/preview-engine/PreviewContainer";
import {
  DEMO_SHAPES,
  DEMO_SPACINGS,
  useDemoPreset,
  type DemoColor,
  type DemoShape,
  type DemoSpacing,
} from "./demo-shell";
import { cn } from "@/lib/utils";

type WfXY = { x: number; y: number };
type WfVariant = "default" | "enterprise" | "minimal" | "glass" | "compact";

interface WfNode {
  id: string;
  type: string;
  position: WfXY;
  data: { label?: string; description?: string };
}

interface WfEdge {
  id: string;
  source: string;
  target: string;
  animated?: boolean;
  lineStyle?: "solid" | "dashed" | "dotted";
}

interface WfViewport {
  x: number;
  y: number;
  zoom: number;
}

interface WfNodeSize {
  width: number;
  height: number;
}

interface WfConnStart {
  nodeId: string;
  handleId: string;
  type: "source" | "target";
}

const WF_ACCENT: Record<DemoColor, { solid: string; fg: string; soft: string; edge: string }> = {
  default: { solid: "hsl(var(--foreground))", fg: "hsl(var(--background))", soft: "hsl(var(--muted))", edge: "hsl(var(--foreground) / 0.45)" },
  blue: { solid: "#2563eb", fg: "#ffffff", soft: "rgba(37,99,235,0.14)", edge: "#3b82f6" },
  emerald: { solid: "#10b981", fg: "#ffffff", soft: "rgba(16,185,129,0.14)", edge: "#10b981" },
  rose: { solid: "#f43f5e", fg: "#ffffff", soft: "rgba(244,63,94,0.14)", edge: "#f43f5e" },
  amber: { solid: "#f59e0b", fg: "#09090b", soft: "rgba(245,158,11,0.16)", edge: "#f59e0b" },
  violet: { solid: "#7c3aed", fg: "#ffffff", soft: "rgba(124,58,237,0.14)", edge: "#8b5cf6" },
  indigo: { solid: "#4f46e5", fg: "#ffffff", soft: "rgba(79,70,229,0.14)", edge: "#6366f1" },
  sky: { solid: "#0ea5e9", fg: "#09090b", soft: "rgba(14,165,233,0.14)", edge: "#0ea5e9" },
  slate: { solid: "#475569", fg: "#ffffff", soft: "rgba(71,85,105,0.14)", edge: "#64748b" },
  orange: { solid: "#f97316", fg: "#ffffff", soft: "rgba(249,115,22,0.14)", edge: "#f97316" },
};

const WF_NODE_META: Record<string, { icon: React.ComponentType<{ className?: string }>; label: string; tint: string; color: string }> = {
  trigger: { icon: Play, label: "Trigger", tint: "rgba(16,185,129,0.14)", color: "#10b981" },
  action: { icon: Settings2, label: "Action", tint: "rgba(59,130,246,0.14)", color: "#3b82f6" },
  condition: { icon: GitBranch, label: "Condition", tint: "rgba(245,158,11,0.15)", color: "#f59e0b" },
  agent: { icon: Sparkles, label: "AI Agent", tint: "rgba(139,92,246,0.15)", color: "#8b5cf6" },
};

const WF_RADIUS: Record<DemoShape, number> = { square: 0, sharp: 6, default: 14, rounded: 20 };
const WF_SPACING: Record<DemoSpacing, { padX: number; padY: number; gap: number }> = {
  "2x": { padX: 12, padY: 10, gap: 10 },
  "4x": { padX: 14, padY: 12, gap: 12 },
  default: { padX: 16, padY: 14, gap: 12 },
  "6x": { padX: 20, padY: 18, gap: 14 },
  "8x": { padX: 24, padY: 22, gap: 16 },
};
const WF_NODE_WIDTH = 236;

const WORKFLOW_DEMO_NODES: WfNode[] = [
  { id: "1", type: "trigger", position: { x: 40, y: 120 }, data: { label: "Webhook Trigger", description: "POST /events/order" } },
  { id: "2", type: "agent", position: { x: 340, y: 120 }, data: { label: "AI Processor", description: "Classify & enrich payload" } },
  { id: "3", type: "condition", position: { x: 640, y: 40 }, data: { label: "Priority Check", description: "Route urgent requests" } },
  { id: "4", type: "action", position: { x: 640, y: 200 }, data: { label: "Send Email", description: "Notify customer receipt" } },
];

const WORKFLOW_DEMO_EDGES: WfEdge[] = [
  { id: "e1-2", source: "1", target: "2", animated: true, lineStyle: "solid" },
  { id: "e2-3", source: "2", target: "3", animated: true, lineStyle: "solid" },
  { id: "e2-4", source: "2", target: "4", animated: true, lineStyle: "solid" },
];

interface WfCtx {
  containerRef: React.RefObject<HTMLDivElement | null>;
  nodes: WfNode[];
  edges: WfEdge[];
  setNodes: React.Dispatch<React.SetStateAction<WfNode[]>>;
  setEdges: React.Dispatch<React.SetStateAction<WfEdge[]>>;
  viewport: WfViewport;
  setViewport: React.Dispatch<React.SetStateAction<WfViewport>>;
  fitView: () => void;
  nodeSizes: Record<string, WfNodeSize>;
  reportNodeSize: (id: string, size: WfNodeSize) => void;
  isConnecting: boolean;
  connectionStart: WfConnStart | null;
  connectionEnd: WfXY | null;
  startConnection: (nodeId: string, handleId: string, type: "source" | "target", e: React.PointerEvent) => void;
  hoveredHandle: WfConnStart | null;
  setHoveredHandle: React.Dispatch<React.SetStateAction<WfConnStart | null>>;
  editingNode: { node: WfNode; isNew: boolean } | null;
  setEditingNode: React.Dispatch<React.SetStateAction<{ node: WfNode; isNew: boolean } | null>>;
  selectedNodes: string[];
  selectedEdges: string[];
  selectNode: (id: string, multi?: boolean) => void;
  selectEdge: (id: string, multi?: boolean) => void;
  clearSelection: () => void;
  deleteNode: (id: string) => void;
  deleteEdge: (id: string) => void;
  updateEdge: (id: string, patch: Partial<WfEdge>) => void;
  variant: WfVariant;
  color: DemoColor;
  shape: DemoShape;
  spacing: DemoSpacing;
}

const WfContext = createContext<WfCtx | null>(null);
function useWf() {
  const ctx = useContext(WfContext);
  if (!ctx) throw new Error("useWf must be inside WorkflowBuilderCanvas");
  return ctx;
}

function computeEdgeCurve(start: WfXY, end: WfXY) {
  const dist = Math.abs(end.x - start.x);
  const handleOffset = Math.max(56, Math.min(180, dist * 0.52));
  const c1x = start.x + handleOffset;
  const c1y = start.y;
  const c2x = end.x - handleOffset;
  const c2y = end.y;
  const d = `M ${start.x} ${start.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${end.x} ${end.y}`;
  const midX = 0.125 * start.x + 0.375 * c1x + 0.375 * c2x + 0.125 * end.x;
  const midY = 0.125 * start.y + 0.375 * c1y + 0.375 * c2y + 0.125 * end.y;
  return { d, midX, midY };
}

function WfEdgePath({ edge, d, markerId }: { edge: WfEdge; d: string; markerId: string }) {
  const { selectedEdges, selectEdge, color } = useWf();
  const [hovered, setHovered] = useState(false);
  const isSelected = selectedEdges.includes(edge.id);
  const accent = WF_ACCENT[color];
  const strokeColor = isSelected || hovered ? accent.solid : accent.edge;
  const dashArray = edge.animated ? "7 6" : edge.lineStyle === "dashed" ? "8 6" : edge.lineStyle === "dotted" ? "2 5" : undefined;

  return (
    <g
      className="pointer-events-auto cursor-pointer"
      onPointerDown={(e) => { e.stopPropagation(); selectEdge(edge.id); }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <path d={d} fill="none" stroke="transparent" strokeWidth={22} />
      {(isSelected || hovered) && (
        <path d={d} fill="none" stroke={accent.solid} strokeWidth={isSelected ? 7 : 5} strokeOpacity={0.14} strokeLinecap="round" />
      )}
      {edge.animated && (
        <path d={d} fill="none" stroke={strokeColor} strokeWidth={isSelected ? 2 : 1.5} strokeOpacity={0.28} />
      )}
      <path
        d={d}
        fill="none"
        stroke={strokeColor}
        strokeWidth={isSelected ? 2.4 : 2}
        strokeDasharray={dashArray}
        strokeLinecap="round"
        markerEnd={isSelected || hovered ? `url(#wf-arrow-active-${markerId})` : `url(#wf-arrow-${markerId})`}
      >
        {edge.animated && <animate attributeName="stroke-dashoffset" from="26" to="0" dur="1.1s" repeatCount="indefinite" />}
      </path>
    </g>
  );
}

function WfEdgeControls({ edge, x, y }: { edge: WfEdge; x: number; y: number }) {
  const { selectedEdges, deleteEdge, updateEdge } = useWf();
  if (!selectedEdges.includes(edge.id)) return null;
  const cycleStyle = () => {
    const order: Array<"solid" | "dashed" | "dotted"> = ["solid", "dashed", "dotted"];
    const next = order[(order.indexOf(edge.lineStyle ?? "solid") + 1) % order.length];
    updateEdge(edge.id, { lineStyle: next, animated: false });
  };
  return (
    <div
      className="pointer-events-auto absolute flex items-center gap-1 px-1.5 py-1 rounded-full border border-border bg-background"
      style={{ left: x, top: y, transform: "translate(-50%, -50%)", zIndex: 35 }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => updateEdge(edge.id, { animated: !edge.animated })}
        className={cn(
          "px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer",
          edge.animated ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground hover:bg-muted"
        )}
      >
        Flow
      </button>
      <button
        type="button"
        onClick={cycleStyle}
        className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
      >
        {edge.lineStyle ?? "solid"}
      </button>
      <span className="w-px h-3 bg-border" aria-hidden="true" />
      <button
        type="button"
        onClick={() => deleteEdge(edge.id)}
        aria-label="Remove connection"
        className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-rose-500 text-white hover:bg-rose-600 transition-colors cursor-pointer"
      >
        <X className="w-3 h-3" />
      </button>
    </div>
  );
}

function WfHandle({ type, position, nodeId, id = "default" }: { type: "source" | "target"; position: "left" | "right"; nodeId: string; id?: string }) {
  const { startConnection, isConnecting, connectionStart, hoveredHandle, setHoveredHandle, color } = useWf();
  const accent = WF_ACCENT[color];
  const isHovered = hoveredHandle?.nodeId === nodeId && hoveredHandle?.handleId === id && hoveredHandle?.type === type;
  const isCompatibleTarget = isConnecting && connectionStart && connectionStart.nodeId !== nodeId && connectionStart.type !== type;
  const isSourceActive = isConnecting && connectionStart?.nodeId === nodeId && connectionStart?.type === type;

  return (
    <div
      data-wf-handle="true"
      data-node-id={nodeId}
      data-handle-id={id}
      data-handle-type={type}
      title={type === "source" ? "Drag to connect output" : "Input connection"}
      className={cn(
        "absolute w-4 h-4 rounded-full cursor-crosshair transition-transform flex items-center justify-center",
        position === "left" ? "-left-[8px] top-1/2 -translate-y-1/2" : "-right-[8px] top-1/2 -translate-y-1/2",
        isHovered || isSourceActive ? "scale-125" : isCompatibleTarget ? "scale-110" : "hover:scale-125"
      )}
      style={{
        zIndex: 45,
        backgroundColor: isHovered || isSourceActive ? accent.solid : "hsl(var(--background))",
        borderWidth: 2,
        borderStyle: "solid",
        borderColor: isCompatibleTarget || isHovered || isSourceActive ? accent.solid : "hsl(var(--foreground) / 0.55)",
      }}
      onPointerDown={(e) => startConnection(nodeId, id, type, e)}
      onPointerEnter={() => { if (isConnecting) setHoveredHandle({ nodeId, handleId: id, type }); }}
      onPointerLeave={() => { if (isConnecting) setHoveredHandle(null); }}
    >
      <span className="absolute -inset-3 rounded-full" aria-hidden="true" />
    </div>
  );
}

function WfNodeCard({ node }: { node: WfNode }) {
  const { setNodes, viewport, selectNode, selectedNodes, deleteNode, reportNodeSize, variant, color, shape, spacing, setEditingNode } = useWf();
  const nodeRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ pointerId: number; startX: number; startY: number; originX: number; originY: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const isSelected = selectedNodes.includes(node.id);
  const accent = WF_ACCENT[color];
  const radius = WF_RADIUS[shape];
  const pad = WF_SPACING[spacing];
  const meta = WF_NODE_META[node.type] ?? { icon: Zap, label: node.type, tint: accent.soft, color: accent.solid };
  const Icon = meta.icon;
  const iconBg = color === "default" ? meta.tint : accent.soft;
  const iconColor = color === "default" ? meta.color : accent.solid;

  useEffect(() => {
    const el = nodeRef.current;
    if (!el) return;
    const measure = () => reportNodeSize(node.id, { width: el.offsetWidth || WF_NODE_WIDTH, height: el.offsetHeight || 72 });
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [node.id, reportNodeSize]);

  return (
    <div
      ref={nodeRef}
      data-wf-node={node.id}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        selectNode(node.id, e.shiftKey);
        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, originX: node.position.x, originY: node.position.y };
        setIsDragging(true);
      }}
      onPointerMove={(e) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== e.pointerId) return;
        const dx = (e.clientX - drag.startX) / viewport.zoom;
        const dy = (e.clientY - drag.startY) / viewport.zoom;
        const nextX = Math.round(drag.originX + dx);
        const nextY = Math.round(drag.originY + dy);
        setNodes((prev) => prev.map((n) => (n.id === node.id ? { ...n, position: { x: nextX, y: nextY } } : n)));
      }}
      onPointerUp={(e) => { if (dragRef.current?.pointerId === e.pointerId) { dragRef.current = null; setIsDragging(false); } }}
      onPointerCancel={(e) => { if (dragRef.current?.pointerId === e.pointerId) { dragRef.current = null; setIsDragging(false); } }}
      onDoubleClick={(e) => { e.stopPropagation(); setEditingNode({ isNew: false, node }); }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn("absolute pointer-events-auto", isDragging ? "cursor-grabbing z-30" : "cursor-grab", isSelected ? "z-20" : "z-10 hover:z-20")}
      style={{
        left: 0,
        top: 0,
        width: WF_NODE_WIDTH,
        borderRadius: radius,
        transform: `translate3d(${node.position.x}px, ${node.position.y}px, 0)`,
        outline: isSelected ? `2px solid ${accent.solid}` : undefined,
        outlineOffset: isSelected ? 2 : undefined,
      }}
    >
      <div
        className="w-full flex flex-col border transition-colors"
        style={{
          borderRadius: variant === "minimal" ? 0 : radius,
          paddingLeft: pad.padX,
          paddingRight: pad.padX,
          paddingTop: variant === "compact" ? 10 : pad.padY,
          paddingBottom: variant === "compact" ? 10 : pad.padY,
          backgroundColor: variant === "glass" ? "hsl(var(--card) / 0.72)" : variant === "minimal" ? "hsl(var(--background))" : "hsl(var(--card))",
          borderColor: variant === "enterprise" ? "hsl(var(--foreground) / 0.16)" : "hsl(var(--border))",
          borderLeftWidth: variant === "minimal" ? 3 : 1,
          borderLeftColor: variant === "minimal" ? iconColor : undefined,
          backdropFilter: variant === "glass" ? "blur(12px)" : undefined,
          WebkitBackdropFilter: variant === "glass" ? "blur(12px)" : undefined,
        }}
      >
        <div className="flex items-center" style={{ gap: pad.gap }}>
          <div className="w-8 h-8 flex items-center justify-center shrink-0" style={{ borderRadius: Math.max(4, radius - 4), backgroundColor: iconBg, color: iconColor }}>
            <Icon className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1 flex flex-col">
            <span className="text-[13px] font-semibold tracking-tight text-foreground truncate leading-snug">{node.data?.label || meta.label}</span>
            {variant !== "compact" && <span className="text-[11px] text-muted-foreground truncate leading-snug mt-0.5">{node.data?.description || meta.label}</span>}
          </div>
        </div>
        {variant === "enterprise" && (
          <div className="mt-2.5 pt-2 border-t border-border/60 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
            <span>{meta.label}</span>
            <span className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: iconColor }} />
              Ready
            </span>
          </div>
        )}
      </div>

      <AnimatePresence>
        {(isHovered || isSelected) && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute -top-9 right-0 flex items-center gap-1 p-0.5 rounded-lg border border-border bg-background z-40 pointer-events-auto"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <button type="button" onClick={(e) => { e.stopPropagation(); setEditingNode({ isNew: false, node }); }} aria-label="Edit node" className="inline-flex items-center justify-center w-6 h-6 rounded-md text-foreground hover:bg-muted transition-colors cursor-pointer">
              <Edit2 className="w-3 h-3" />
            </button>
            <button type="button" onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }} aria-label="Delete node" className="inline-flex items-center justify-center w-6 h-6 rounded-md text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer">
              <Trash2 className="w-3 h-3" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <WfHandle type="target" position="left" nodeId={node.id} />
      <WfHandle type="source" position="right" nodeId={node.id} />
    </div>
  );
}

function WfNodeEditor() {
  const { editingNode, setEditingNode, setNodes, color, shape } = useWf();
  const accent = WF_ACCENT[color];
  const radius = WF_RADIUS[shape];
  if (!editingNode) return null;

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const label = String(formData.get("label") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const type = String(formData.get("type") ?? "action");
    if (!label) return;
    const updated: WfNode = { ...editingNode.node, type, data: { ...editingNode.node.data, label, description } };
    if (editingNode.isNew) setNodes((prev) => [...prev, updated]);
    else setNodes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
    setEditingNode(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 bg-background/75 backdrop-blur-sm flex items-center justify-center p-4 pointer-events-auto"
      onPointerDown={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) setEditingNode(null); }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.18, ease: [0.32, 0.72, 0, 1] }}
        className="bg-card text-card-foreground border border-border w-full max-w-sm overflow-hidden flex flex-col"
        style={{ borderRadius: radius }}
      >
        <div className="px-5 py-3.5 border-b border-border flex items-center justify-between bg-muted/30">
          <h3 className="font-semibold text-sm">{editingNode.isNew ? "Add Node" : "Edit Node"}</h3>
          <button type="button" onClick={() => setEditingNode(null)} aria-label="Close editor" className="p-1 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSave} className="p-5 flex flex-col gap-4">
          <div className="space-y-1.5">
            <label htmlFor="wf-demo-type" className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Type</label>
            <div className="relative">
              <select id="wf-demo-type" name="type" defaultValue={editingNode.node.type} className="w-full h-10 bg-background border border-border pl-3 pr-9 text-sm text-foreground outline-none cursor-pointer" style={{ borderRadius: Math.max(4, radius - 4), appearance: "none", WebkitAppearance: "none" }}>
                <option value="trigger">Trigger (Start)</option>
                <option value="action">Action (Task)</option>
                <option value="condition">Condition (Branch)</option>
                <option value="agent">Agent (AI)</option>
              </select>
              <ChevronDown className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="wf-demo-label" className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Label</label>
            <input id="wf-demo-label" name="label" required autoFocus defaultValue={editingNode.node.data?.label ?? ""} placeholder="e.g. Fetch User Data" className="w-full h-10 bg-background border border-border px-3 text-sm text-foreground outline-none" style={{ borderRadius: Math.max(4, radius - 4) }} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="wf-demo-desc" className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Description</label>
            <textarea id="wf-demo-desc" name="description" rows={2} defaultValue={editingNode.node.data?.description ?? ""} placeholder="Short summary of this step…" className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground outline-none resize-none" style={{ borderRadius: Math.max(4, radius - 4) }} />
          </div>
          <div className="flex items-center justify-end gap-2 pt-1">
            <button type="button" onClick={() => setEditingNode(null)} className="px-3.5 py-2 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer" style={{ borderRadius: Math.max(4, radius - 4) }}>Cancel</button>
            <button type="submit" className="px-4 py-2 text-xs font-medium hover:opacity-90 cursor-pointer" style={{ backgroundColor: accent.solid, color: accent.fg, borderRadius: Math.max(4, radius - 4) }}>Save Node</button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

function WfToolbar() {
  const { containerRef, setViewport, fitView, setEditingNode, viewport, variant, shape, color } = useWf();
  const accent = WF_ACCENT[color];
  const radius = WF_RADIUS[shape];
  const zoomPct = Math.round(viewport.zoom * 100);

  const handleAddNode = () => {
    const rect = containerRef.current?.getBoundingClientRect();
    const centerX = rect ? (rect.width / 2 - viewport.x) / viewport.zoom - WF_NODE_WIDTH / 2 : 300;
    const centerY = rect ? (rect.height / 2 - viewport.y) / viewport.zoom - 36 : 180;
    setEditingNode({
      isNew: true,
      node: { id: `node-${Date.now()}`, type: "action", position: { x: Math.round(centerX), y: Math.round(centerY) }, data: { label: "New Action", description: "Describe this step" } },
    });
  };

  return (
    <div
      className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1 p-1 border border-border z-40 pointer-events-auto"
      style={{
        borderRadius: shape === "square" || shape === "sharp" ? radius : 9999,
        backgroundColor: variant === "glass" ? "hsl(var(--background) / 0.72)" : "hsl(var(--background))",
        backdropFilter: variant === "glass" ? "blur(10px)" : undefined,
      }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <button type="button" onClick={handleAddNode} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium hover:opacity-90 cursor-pointer" style={{ borderRadius: shape === "square" || shape === "sharp" ? Math.max(2, radius - 2) : 9999, backgroundColor: accent.solid, color: accent.fg }}>
        <Plus className="w-3.5 h-3.5" />
        <span>Add Node</span>
      </button>
      <span className="w-px h-4 bg-border mx-1" aria-hidden="true" />
      <button type="button" onClick={() => setViewport((p) => ({ ...p, zoom: Math.max(0.35, Number((p.zoom - 0.15).toFixed(2))) }))} aria-label="Zoom out" className="p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer">
        <Minus className="w-3.5 h-3.5" />
      </button>
      <span className="font-mono text-[10px] tabular-nums text-muted-foreground min-w-[36px] text-center">{zoomPct}%</span>
      <button type="button" onClick={() => setViewport((p) => ({ ...p, zoom: Math.min(2, Number((p.zoom + 0.15).toFixed(2))) }))} aria-label="Zoom in" className="p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer">
        <Plus className="w-3.5 h-3.5" />
      </button>
      <button type="button" onClick={fitView} aria-label="Fit view" className="p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer">
        <Maximize2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

function WfMiniMap() {
  const { nodes, edges, nodeSizes, variant, shape, color } = useWf();
  const accent = WF_ACCENT[color];
  const radius = WF_RADIUS[shape];
  if (variant === "compact" || nodes.length === 0) return null;

  let minX = Infinity; let minY = Infinity; let maxX = -Infinity; let maxY = -Infinity;
  for (const n of nodes) {
    const sz = nodeSizes[n.id] ?? { width: WF_NODE_WIDTH, height: 76 };
    minX = Math.min(minX, n.position.x); minY = Math.min(minY, n.position.y);
    maxX = Math.max(maxX, n.position.x + sz.width); maxY = Math.max(maxY, n.position.y + sz.height);
  }
  const pad = 120;
  minX -= pad; minY -= pad; maxX += pad; maxY += pad;
  const spanW = Math.max(1, maxX - minX);
  const spanH = Math.max(1, maxY - minY);
  const mapW = 136; const mapH = 84;
  const toX = (x: number) => ((x - minX) / spanW) * mapW;
  const toY = (y: number) => ((y - minY) / spanH) * mapH;

  return (
    <div aria-hidden="true" className="hidden sm:block absolute bottom-4 right-4 z-40 border border-border overflow-hidden pointer-events-none" style={{ width: mapW, height: mapH, borderRadius: Math.max(4, radius - 4), backgroundColor: "hsl(var(--background) / 0.86)", backdropFilter: "blur(8px)" }}>
      <svg width={mapW} height={mapH} className="block">
        {edges.map((e) => {
          const sNode = nodes.find((n) => n.id === e.source);
          const tNode = nodes.find((n) => n.id === e.target);
          if (!sNode || !tNode) return null;
          const sSz = nodeSizes[sNode.id] ?? { width: WF_NODE_WIDTH, height: 76 };
          const tSz = nodeSizes[tNode.id] ?? { width: WF_NODE_WIDTH, height: 76 };
          return <line key={e.id} x1={toX(sNode.position.x + sSz.width)} y1={toY(sNode.position.y + sSz.height / 2)} x2={toX(tNode.position.x)} y2={toY(tNode.position.y + tSz.height / 2)} stroke={accent.edge} strokeWidth={1.2} />;
        })}
        {nodes.map((n) => {
          const sz = nodeSizes[n.id] ?? { width: WF_NODE_WIDTH, height: 76 };
          return <rect key={n.id} x={toX(n.position.x)} y={toY(n.position.y)} width={Math.max(8, (sz.width / spanW) * mapW)} height={Math.max(5, (sz.height / spanH) * mapH)} rx={2} fill={accent.solid} fillOpacity={0.82} />;
        })}
      </svg>
    </div>
  );
}

function WorkflowBuilderInstance({ variant, color, shape, spacing }: { variant: WfVariant; color: DemoColor; shape: DemoShape; spacing: DemoSpacing }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const markerId = useId().replace(/:/g, "-");
  const [nodes, setNodes] = useState<WfNode[]>(WORKFLOW_DEMO_NODES);
  const [edges, setEdges] = useState<WfEdge[]>(WORKFLOW_DEMO_EDGES);
  const [viewport, setViewport] = useState<WfViewport>({ x: 0, y: 0, zoom: 1 });
  const [nodeSizes, setNodeSizes] = useState<Record<string, WfNodeSize>>({});
  const hasFittedRef = useRef(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionStart, setConnectionStart] = useState<WfConnStart | null>(null);
  const [connectionEnd, setConnectionEnd] = useState<WfXY | null>(null);
  const [hoveredHandle, setHoveredHandle] = useState<WfConnStart | null>(null);
  const [editingNode, setEditingNode] = useState<{ node: WfNode; isNew: boolean } | null>(null);
  const [selectedNodes, setSelectedNodes] = useState<string[]>([]);
  const [selectedEdges, setSelectedEdges] = useState<string[]>([]);
  const panRef = useRef<{ startX: number; startY: number; vpX: number; vpY: number } | null>(null);
  const [isPanning, setIsPanning] = useState(false);

  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);
  const viewportRef = useRef(viewport);
  const nodeSizesRef = useRef(nodeSizes);
  const isConnectingRef = useRef(isConnecting);
  const connectionStartRef = useRef<WfConnStart | null>(connectionStart);
  useEffect(() => {
    nodesRef.current = nodes;
    edgesRef.current = edges;
    viewportRef.current = viewport;
    nodeSizesRef.current = nodeSizes;
    isConnectingRef.current = isConnecting;
    connectionStartRef.current = connectionStart;
  }, [nodes, edges, viewport, nodeSizes, isConnecting, connectionStart]);

  const reportNodeSize = useCallback((id: string, size: WfNodeSize) => {
    setNodeSizes((prev) => {
      const cur = prev[id];
      if (cur && Math.abs(cur.width - size.width) < 0.5 && Math.abs(cur.height - size.height) < 0.5) return prev;
      return { ...prev, [id]: size };
    });
  }, []);

  const fitView = useCallback(() => {
    const el = containerRef.current;
    if (!el || nodes.length === 0) { setViewport({ x: 0, y: 0, zoom: 1 }); return; }
    const rect = el.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    let minX = Infinity; let minY = Infinity; let maxX = -Infinity; let maxY = -Infinity;
    for (const n of nodes) {
      const sz = nodeSizes[n.id] ?? { width: WF_NODE_WIDTH, height: variant === "compact" ? 56 : 78 };
      minX = Math.min(minX, n.position.x); minY = Math.min(minY, n.position.y);
      maxX = Math.max(maxX, n.position.x + sz.width); maxY = Math.max(maxY, n.position.y + sz.height);
    }
    const pad = 64;
    const contentW = Math.max(1, maxX - minX);
    const contentH = Math.max(1, maxY - minY);
    const zoom = Math.max(0.45, Math.min(1.05, Math.min((rect.width - pad * 2) / contentW, (rect.height - pad * 2 - 44) / contentH)));
    setViewport({ x: (rect.width - contentW * zoom) / 2 - minX * zoom, y: (rect.height - 44 - contentH * zoom) / 2 - minY * zoom, zoom });
  }, [nodeSizes, nodes, variant]);

  useLayoutEffect(() => {
    if (hasFittedRef.current || !containerRef.current || nodes.length === 0) return;
    hasFittedRef.current = true;
    fitView();
  }, [fitView, nodes.length]);

  const selectNode = useCallback((id: string, multi = false) => {
    setSelectedNodes((prev) => (multi ? (prev.includes(id) ? prev.filter((n) => n !== id) : [...prev, id]) : [id]));
    if (!multi) setSelectedEdges([]);
  }, []);

  const selectEdge = useCallback((id: string, multi = false) => {
    setSelectedEdges((prev) => (multi ? (prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]) : [id]));
    if (!multi) setSelectedNodes([]);
  }, []);

  const clearSelection = useCallback(() => { setSelectedNodes([]); setSelectedEdges([]); }, []);

  const deleteNode = useCallback((id: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== id));
    setEdges((prev) => prev.filter((e) => e.source !== id && e.target !== id));
    setSelectedNodes((prev) => prev.filter((n) => n !== id));
  }, []);

  const deleteEdge = useCallback((id: string) => {
    setEdges((prev) => prev.filter((e) => e.id !== id));
    setSelectedEdges((prev) => prev.filter((e) => e !== id));
  }, []);

  const updateEdge = useCallback((id: string, patch: Partial<WfEdge>) => {
    setEdges((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  }, []);

  const cancelConnection = useCallback(() => {
    isConnectingRef.current = false;
    connectionStartRef.current = null;
    setIsConnecting(false);
    setConnectionStart(null);
    setConnectionEnd(null);
    setHoveredHandle(null);
  }, []);

  const commitConnection = useCallback((start: WfConnStart, targetNodeId: string) => {
    if (!targetNodeId || targetNodeId === start.nodeId) return;
    const source = start.type === "source" ? start.nodeId : targetNodeId;
    const target = start.type === "source" ? targetNodeId : start.nodeId;
    if (edgesRef.current.some((e) => e.source === source && e.target === target)) return;
    const id = `e-${source}-${target}-${Date.now()}`;
    setEdges((prev) => (prev.some((e) => e.source === source && e.target === target) ? prev : [...prev, { id, source, target, lineStyle: "solid", animated: true }]));
    setSelectedEdges([id]);
    setSelectedNodes([]);
  }, []);

  const resolveDropTarget = useCallback((clientX: number, clientY: number, start: WfConnStart) => {
    const container = containerRef.current;
    if (!container) return null;
    const hitEl = document.elementFromPoint(clientX, clientY);
    const handleEl = hitEl?.closest("[data-wf-handle]");
    if (handleEl) {
      const nodeId = handleEl.getAttribute("data-node-id");
      if (nodeId && nodeId !== start.nodeId) {
        return { nodeId, handleId: "default", type: (handleEl.getAttribute("data-handle-type") || (start.type === "source" ? "target" : "source")) as "source" | "target" };
      }
    }
    const rect = container.getBoundingClientRect();
    const vp = viewportRef.current;
    const canvasX = (clientX - rect.left - vp.x) / vp.zoom;
    const canvasY = (clientY - rect.top - vp.y) / vp.zoom;
    const preferredType: "source" | "target" = start.type === "source" ? "target" : "source";
    const snapRadius = 48 / vp.zoom;
    let best: { nodeId: string; handleId: string; type: "source" | "target"; dist: number; pos: WfXY } | null = null;
    for (const n of nodesRef.current) {
      if (n.id === start.nodeId) continue;
      const sz = nodeSizesRef.current[n.id] ?? { width: WF_NODE_WIDTH, height: variant === "compact" ? 56 : 78 };
      const hx = preferredType === "target" ? n.position.x : n.position.x + sz.width;
      const hy = n.position.y + sz.height / 2;
      const dist = Math.hypot(canvasX - hx, canvasY - hy);
      if (dist <= snapRadius && (!best || dist < best.dist)) best = { nodeId: n.id, handleId: "default", type: preferredType, dist, pos: { x: hx, y: hy } };
    }
    if (best) return best;
    const nodeEl = hitEl?.closest("[data-wf-node]");
    if (nodeEl) {
      const nodeId = nodeEl.getAttribute("data-wf-node");
      if (nodeId && nodeId !== start.nodeId) {
        const n = nodesRef.current.find((item) => item.id === nodeId);
        const sz = n ? nodeSizesRef.current[n.id] ?? { width: WF_NODE_WIDTH, height: variant === "compact" ? 56 : 78 } : null;
        return { nodeId, handleId: "default", type: preferredType, pos: n && sz ? { x: preferredType === "target" ? n.position.x : n.position.x + sz.width, y: n.position.y + sz.height / 2 } : undefined };
      }
    }
    return null;
  }, [variant]);

  const startConnection = useCallback((nodeId: string, handleId: string, type: "source" | "target", e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const activeStart = connectionStartRef.current;
    if (isConnectingRef.current && activeStart) {
      if (activeStart.nodeId !== nodeId) commitConnection(activeStart, nodeId);
      cancelConnection();
      return;
    }
    const start: WfConnStart = { nodeId, handleId, type };
    isConnectingRef.current = true;
    connectionStartRef.current = start;
    setIsConnecting(true);
    setConnectionStart(start);
    const el = containerRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const vp = viewportRef.current;
      setConnectionEnd({ x: (e.clientX - rect.left - vp.x) / vp.zoom, y: (e.clientY - rect.top - vp.y) / vp.zoom });
    }
  }, [cancelConnection, commitConnection]);

  useEffect(() => {
    if (!isConnecting) return;
    const downAt = performance.now();
    const handleMove = (e: PointerEvent) => {
      const el = containerRef.current;
      const start = connectionStartRef.current;
      if (!el || !start) return;
      const snapped = resolveDropTarget(e.clientX, e.clientY, start);
      if (snapped) {
        setHoveredHandle({ nodeId: snapped.nodeId, handleId: snapped.handleId, type: snapped.type });
        if ("pos" in snapped && snapped.pos) { setConnectionEnd(snapped.pos); return; }
      } else setHoveredHandle(null);
      const rect = el.getBoundingClientRect();
      const vp = viewportRef.current;
      setConnectionEnd({ x: (e.clientX - rect.left - vp.x) / vp.zoom, y: (e.clientY - rect.top - vp.y) / vp.zoom });
    };
    const handleUp = (e: PointerEvent) => {
      const start = connectionStartRef.current;
      if (!start) return;
      const target = resolveDropTarget(e.clientX, e.clientY, start);
      if (target) { commitConnection(start, target.nodeId); cancelConnection(); return; }
      const hitEl = document.elementFromPoint(e.clientX, e.clientY);
      if (hitEl?.closest(`[data-wf-handle][data-node-id="${start.nodeId}"]`) && performance.now() - downAt < 350) return;
      cancelConnection();
    };
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") cancelConnection(); };
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("keydown", handleKey);
    return () => { window.removeEventListener("pointermove", handleMove); window.removeEventListener("pointerup", handleUp); window.removeEventListener("keydown", handleKey); };
  }, [cancelConnection, commitConnection, isConnecting, resolveDropTarget]);

  const getHandlePosition = useCallback((nodeId: string, handleType: "source" | "target"): WfXY | null => {
    const node = nodes.find((n) => n.id === nodeId);
    if (!node) return null;
    const sz = nodeSizes[nodeId] ?? { width: WF_NODE_WIDTH, height: variant === "compact" ? 56 : 78 };
    return handleType === "source" ? { x: node.position.x + sz.width, y: node.position.y + sz.height / 2 } : { x: node.position.x, y: node.position.y + sz.height / 2 };
  }, [nodeSizes, nodes, variant]);

  const accent = WF_ACCENT[color];

  return (
    <WfContext.Provider
      value={{ containerRef, nodes, setNodes, edges, setEdges, viewport, setViewport, fitView, nodeSizes, reportNodeSize, isConnecting, connectionStart, connectionEnd, startConnection, hoveredHandle, setHoveredHandle, editingNode, setEditingNode, selectedNodes, selectedEdges, selectNode, selectEdge, clearSelection, deleteNode, deleteEdge, updateEdge, variant, color, shape, spacing }}
    >
      <div
        ref={containerRef}
        tabIndex={0}
        onKeyDown={(e) => {
          const tag = (e.target as HTMLElement).tagName;
          if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
          if (e.key === "Delete" || e.key === "Backspace") {
            if (selectedNodes.length > 0) {
              setNodes((prev) => prev.filter((n) => !selectedNodes.includes(n.id)));
              setEdges((prev) => prev.filter((edge) => !selectedNodes.includes(edge.source) && !selectedNodes.includes(edge.target)));
            }
            if (selectedEdges.length > 0) setEdges((prev) => prev.filter((edge) => !selectedEdges.includes(edge.id)));
            clearSelection();
          } else if (e.key === "Escape") { cancelConnection(); clearSelection(); }
        }}
        className="relative w-full h-full overflow-hidden bg-background select-none outline-none"
      >
        <div
          className={cn("absolute inset-0 w-full h-full overflow-hidden outline-none touch-none", isPanning ? "cursor-grabbing" : "cursor-grab")}
          onWheel={(e) => {
            if (!e.ctrlKey && !e.metaKey) return;
            e.preventDefault();
            const delta = -e.deltaY * 0.0015;
            const rect = e.currentTarget.getBoundingClientRect();
            const mx = e.clientX - rect.left;
            const my = e.clientY - rect.top;
            setViewport((prev) => {
              const nextZoom = Math.min(Math.max(0.35, prev.zoom + delta), 2);
              const sc = nextZoom - prev.zoom;
              return { zoom: nextZoom, x: prev.x - (mx - prev.x) * (sc / prev.zoom), y: prev.y - (my - prev.y) * (sc / prev.zoom) };
            });
          }}
          onPointerDown={(e) => {
            if (e.button !== 0 && e.button !== 1) return;
            if (isConnecting) cancelConnection();
            clearSelection();
            e.currentTarget.setPointerCapture(e.pointerId);
            panRef.current = { startX: e.clientX, startY: e.clientY, vpX: viewport.x, vpY: viewport.y };
            setIsPanning(true);
          }}
          onPointerMove={(e) => {
            const pan = panRef.current;
            if (!pan) return;
            setViewport((prev) => ({ ...prev, x: pan.vpX + (e.clientX - pan.startX), y: pan.vpY + (e.clientY - pan.startY) }));
          }}
          onPointerUp={() => { panRef.current = null; setIsPanning(false); }}
          onPointerCancel={() => { panRef.current = null; setIsPanning(false); }}
        >
          {variant !== "minimal" && (
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ backgroundImage: "radial-gradient(hsl(var(--foreground) / 0.14) 1px, transparent 1px)", backgroundSize: `${24 * viewport.zoom}px ${24 * viewport.zoom}px`, backgroundPosition: `${viewport.x}px ${viewport.y}px` }} />
          )}

          <div className="absolute top-0 left-0 origin-top-left w-full h-full pointer-events-none" style={{ transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})` }}>
            <svg className="absolute inset-0 w-full h-full overflow-visible pointer-events-none z-0">
              <defs>
                <marker id={`wf-arrow-${markerId}`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke={accent.edge} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </marker>
                <marker id={`wf-arrow-active-${markerId}`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke={accent.solid} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </marker>
              </defs>

              {edges.map((edge) => {
                const start = getHandlePosition(edge.source, "source");
                const end = getHandlePosition(edge.target, "target");
                if (!start || !end) return null;
                return <WfEdgePath key={edge.id} edge={edge} d={computeEdgeCurve(start, end).d} markerId={markerId} />;
              })}

              {isConnecting && connectionStart && connectionEnd && (() => {
                const start = getHandlePosition(connectionStart.nodeId, connectionStart.type);
                if (!start) return null;
                const curve = connectionStart.type === "source" ? computeEdgeCurve(start, connectionEnd) : computeEdgeCurve(connectionEnd, start);
                return <path d={curve.d} fill="none" stroke={accent.solid} strokeWidth={2.2} strokeDasharray="6 5" strokeLinecap="round" opacity={0.85} />;
              })()}
            </svg>

            <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 25 }}>
              {edges.map((edge) => {
                const start = getHandlePosition(edge.source, "source");
                const end = getHandlePosition(edge.target, "target");
                if (!start || !end) return null;
                const { midX, midY } = computeEdgeCurve(start, end);
                return <WfEdgeControls key={`ctrl-${edge.id}`} edge={edge} x={midX} y={midY} />;
              })}
            </div>

            <div className="absolute inset-0 pointer-events-none z-10">
              {nodes.map((node) => <WfNodeCard key={node.id} node={node} />)}
            </div>
          </div>
        </div>

        <WfToolbar />
        <WfMiniMap />
        <AnimatePresence>{editingNode && <WfNodeEditor key="editor" />}</AnimatePresence>
      </div>
    </WfContext.Provider>
  );
}

export function WorkflowBuilderDemo() {
  const preset = useDemoPreset();
  const [previewColor, setPreviewColor] = useState<DemoColor>(preset?.color ?? "default");
  const [previewVariant, setPreviewVariant] = useState<WfVariant>("default");
  const [previewShape, setPreviewShape] = useState<DemoShape>(preset?.shape ?? "default");
  const [previewSpacing, setPreviewSpacing] = useState<DemoSpacing>(preset?.spacing ?? "default");

  const pillClass = (active: boolean, uppercase = false) =>
    cn(
      "px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer",
      uppercase ? "uppercase" : "capitalize",
      active ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
    );

  return (
    <PreviewContainer
      title="Workflow Builder"
      description="A node-based visual workflow builder with live bezier connections, drag-to-connect handles, and inline node/edge editing."
      contentClassName="p-0 overflow-hidden items-stretch justify-stretch"
      variants={["default", "enterprise", "minimal", "glass", "compact"] as const}
      activeVariant={previewVariant}
      onVariantChange={(v) => setPreviewVariant(v as WfVariant)}
      colors={DEFAULT_COLORS}
      activeColor={previewColor}
      onColorChange={(c) => setPreviewColor(c as DemoColor)}
      extraControls={
        <div className="flex flex-col gap-5 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Shape</span>
            <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
              {DEMO_SHAPES.map((s) => (
                <button key={s} type="button" onClick={() => setPreviewShape(s)} className={pillClass(previewShape === s)}>{s}</button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Spacing</span>
            <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
              {DEMO_SPACINGS.map((s) => (
                <button key={s} type="button" onClick={() => setPreviewSpacing(s)} className={pillClass(previewSpacing === s, true)}>{s}</button>
              ))}
            </div>
          </div>
        </div>
      }
    >
      <div className="relative w-full" style={{ height: "clamp(420px, 58vh, 520px)" }}>
        <div className="pointer-events-none absolute top-3 left-3 z-40 px-2.5 py-1 rounded-full border border-border bg-background/90 font-mono text-[10px] text-muted-foreground">
          Drag dots to connect · Click line to style or remove
        </div>
        <WorkflowBuilderInstance variant={previewVariant} shape={previewShape} spacing={previewSpacing} color={previewColor} />
      </div>
    </PreviewContainer>
  );
}
