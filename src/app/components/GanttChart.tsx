import React, { useState, useRef } from "react";
import html2canvas from 'html2canvas-pro';
import { Download, Check, Loader2 } from "lucide-react";
import { ScrollArea, ScrollBar } from "./ui/scroll-area";

// ─── Constants ────────────────────────────────────────────────────────────────
const LABEL_WIDTH = 380;
const WEEK_WIDTH = 58;
const ROW_HEIGHT = 58;
const BAR_HEIGHT = 22;
const SECTION_HEIGHT = 30;
const MONTH_HEADER_H = 26;
const WEEK_HEADER_H = 24;
const TOTAL_WEEKS = 36;

// ─── Month definitions ────────────────────────────────────────────────────────
const MONTHS = [
  { name: "April", startWeek: 0, weeks: 4 },
  { name: "May", startWeek: 4, weeks: 4 },
  { name: "June", startWeek: 8, weeks: 4 },
  { name: "July", startWeek: 12, weeks: 4 },
  { name: "August", startWeek: 16, weeks: 4 },
  { name: "September", startWeek: 20, weeks: 4 },
  { name: "October", startWeek: 24, weeks: 4 },
  { name: "November", startWeek: 28, weeks: 4 },
  { name: "December", startWeek: 32, weeks: 4 },
];

const MONTH_COLORS: Record<string, { bg: string; border: string }> = {
  April: { bg: "#eef2ff", border: "#c7d2fe" },
  May: { bg: "#eff6ff", border: "#bfdbfe" },
  June: { bg: "#f0fdf4", border: "#bbf7d0" },
  July: { bg: "#fff7ed", border: "#fed7aa" },
  August: { bg: "#faf5ff", border: "#e9d5ff" },
  September: { bg: "#fef2f2", border: "#fecaca" },
  October: { bg: "#fffbeb", border: "#fde68a" },
  November: { bg: "#ecfeff", border: "#a5f3fc" },
  December: { bg: "#eef2ff", border: "#c7d2fe" },
};

// ─��─ Bar colour palette ───────────────────────────────────────────────────────
const PALETTE = {
  critical: { bg: "#fca5a5", border: "#dc2626", text: "#7f1d1d" },
  regular: { bg: "#93c5fd", border: "#2563eb", text: "#1e3a8a" },
  subtask: { bg: "#c4b5fd", border: "#7c3aed", text: "#3b0764" },
  ongoing: { bg: "#6ee7b7", border: "#059669", text: "#064e3b" },
};

// ─── Data types ───────────────────────────────────────────────────────────────
interface TaskDef {
  type: "task";
  id: number;
  name: string;
  startWeek: number;
  durationWeeks: number;
  fte?: string;
  isCritical?: boolean;
  isSubtask?: boolean;
  isOngoing?: boolean;
  notes?: string;
}

interface SectionDef {
  type: "section";
  name: string;
}

type RowDef = TaskDef | SectionDef;

// ─── Project rows ─────────────────────────────────────────────────────────────
const ROWS: RowDef[] = [
  { type: "section", name: "May" },
  {
    type: "task", id: 15,
    name: "Data preparation",
    startWeek: 0, durationWeeks: 4,
    fte: "0,5 FTE",isCritical: true,
  },
  {
    type: "task", id: 16,
    name: "Data privacy",
    startWeek: 0, durationWeeks: 2.5,
    fte: "0,5 FTE",
  },
  {
    type: "task", id: 17,
    name: "Clarify contact information",
    startWeek: 2.5, durationWeeks: 1
  },
  {
    type: "task", id: 18,
    name: "Works council alignment",
    startWeek: 3.5, durationWeeks: 0.5
  },
  {
    type: "task", id: 1,
    name: "Data integration",
    startWeek: 4, durationWeeks: 1,
    fte: "0,5 FTE",
  },
  // {
  //   type: "task", id: 2,
  //   name: "IT-Entwickler",
  //   startWeek: 0, durationWeeks: 4,
  //   fte: "0,5 FTE", isCritical: true,
  //   notes: "Kritischer Pfad · Gesamtdauer: 1 Monat",
  // },
  {
    type: "task", id: 3,
    name: "Concept phase",
    startWeek: 4, durationWeeks: 1,
    notes: "Start: May 1 – in parallel with integration",
    isCritical: true,
  },
  {
    type: "task", id: 4,
    name: "Alignment phase",
    startWeek: 5, durationWeeks: 1, isCritical: true,
  },
  {
    type: "task", id: 5,
    name: "IT developer (prototype development)",
    startWeek: 6, durationWeeks: 6,
    fte: "0,5 FTE", isCritical: true,
    notes: "Critical path · May: 2 weeks + June: 4 weeks",
  },

  { type: "section", name: "June" },

  { type: "section", name: "July" },
  // {
  //   type: "task", id: 6,
  //   name: "IT-Entwickler (QM)",
  //   startWeek: 12, durationWeeks: 2,
  //   fte: "0,5 FTE", isCritical: true,
  //   notes: "Kritischer Pfad",
  // },
  {
    type: "task", id: 7,
    name: "Feedback from business teams",
    startWeek: 12, durationWeeks: 2,
    isCritical: true,
    notes: "In parallel with finalizing the prototype",
  },
  {
    type: "task", id: 9,
    name: "Provisioning & pre-testing (Ops)",
    startWeek: 14, durationWeeks: 2,
    fte: "0,5 FTE",isCritical: true,
    notes: "1 week after the prototype is finished",
  },
  {
    type: "task", id: 8,
    name: "IT developer (partner list integration)",
    startWeek: 14, durationWeeks: 1,
    fte: "0,5 FTE",
  },
  {
    type: "task", id: 12,
    name: "Sales rep for presentation & point of contact",
    startWeek: 16, durationWeeks: 4,isCritical: true,
    fte: "0,5 FTE"
  },
  {
    type: "task", id: 13,
    name: "Collect user feedback",
    startWeek: 18, durationWeeks: 2,
    notes: "From mid-August",
  },

  { type: "section", name: "September" },
  {
    type: "task", id: 14,
    name: "Evaluate user feedback",
    startWeek: 20, durationWeeks: 1,isCritical: true,
  },
  {
    type: "task", id: 10,
    name: "Ongoing data maintenance",
    startWeek: 14, durationWeeks: 8,
    isOngoing: true,
    notes: "Starts in parallel with finalization · daily",
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getMonthForWeek(weekIdx: number) {
  return MONTHS.find((m) => weekIdx >= m.startWeek && weekIdx < m.startWeek + m.weeks);
}

function getPalette(task: TaskDef) {
  if (task.isCritical) return PALETTE.critical;
  if (task.isSubtask) return PALETTE.subtask;
  if (task.isOngoing) return PALETTE.ongoing;
  return PALETTE.regular;
}

const TASK_ROWS = ROWS.filter((r): r is TaskDef => r.type === "task");

// ─── Component ────────────────────────────────────────────────────────────────
export function GanttChart() {
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    content: string;
    title: string;
  } | null>(null);
  const [downloadState, setDownloadState] = useState<
    "idle" | "downloading" | "downloaded"
  >("idle");

  const containerRef = useRef<HTMLDivElement>(null);
  const chartWidth = TOTAL_WEEKS * WEEK_WIDTH;
  const totalWidth = LABEL_WIDTH + chartWidth;

  async function downloadChartAsPng() {
    if (!containerRef.current || downloadState !== "idle") return;
    setDownloadState("downloading");
    try {
      // Capture the inner content (not the scroll container) for cleaner lines and no scrollbars.
      const exportNode =
        containerRef.current.querySelector<HTMLElement>(":scope > div") ??
        containerRef.current;

      // Ensure fonts are ready before we snapshot.
      await (document as any).fonts?.ready?.catch(() => { });

      const EXPORT_ATTR = "data-export-root";
      exportNode.setAttribute(EXPORT_ATTR, "1");

      const originalNodes: HTMLElement[] = [
        exportNode,
        ...Array.from(exportNode.querySelectorAll<HTMLElement>("*")),
      ];

      const exportWidth = Math.ceil(exportNode.scrollWidth || exportNode.clientWidth);
      const exportHeight = Math.ceil(exportNode.scrollHeight || exportNode.clientHeight);

      const exportScale = Math.min(
        4,
        Math.max(2, (window.devicePixelRatio || 1) * 2),
      );

      const canvas = await html2canvas(exportNode, {
        backgroundColor: "#ffffff",
        scale: exportScale,
        useCORS: true,
        logging: false,
        width: exportWidth,
        height: exportHeight,
        windowWidth: exportWidth,
        windowHeight: exportHeight,
        onclone: (clonedDoc) => {
          const clonedRoot = clonedDoc.querySelector<HTMLElement>(
            `[${EXPORT_ATTR}="1"]`,
          );
          if (!clonedRoot) return;

          // Inline computed styles so we can safely disable stylesheets that contain
          // unsupported color functions (e.g. oklch) without losing typography/layout.
          const clonedNodes: HTMLElement[] = [
            clonedRoot,
            ...Array.from(clonedRoot.querySelectorAll<HTMLElement>("*")),
          ];
          const count = Math.min(originalNodes.length, clonedNodes.length);
          for (let i = 0; i < count; i++) {
            const from = originalNodes[i];
            const to = clonedNodes[i];
            const style = window.getComputedStyle(from);
            for (let j = 0; j < style.length; j++) {
              const prop = style[j];
              try {
                to.style.setProperty(prop, style.getPropertyValue(prop), style.getPropertyPriority(prop));
              } catch {
                // Ignore readonly / unsupported properties.
              }
            }
          }

          // Sticky positioning can render oddly in snapshots; flatten it for export.
          for (const el of clonedNodes) {
            if (el.style.position === "sticky") {
              el.style.position = "static";
              el.style.top = "auto";
            }
          }

          // Disable all stylesheets in the cloned document to prevent html2canvas from
          // parsing unsupported CSS (e.g. oklch()).
          for (const styleEl of Array.from(clonedDoc.querySelectorAll("style"))) {
            (styleEl as HTMLStyleElement).media = "not all";
          }
          for (const linkEl of Array.from(clonedDoc.querySelectorAll('link[rel="stylesheet"]'))) {
            (linkEl as HTMLLinkElement).disabled = true;
          }

          // Ensure the full content is visible for the snapshot.
          clonedRoot.style.overflow = "visible";
        },
      });
      exportNode.removeAttribute(EXPORT_ATTR);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("toBlob() returned null"))),
          "image/png",
        );
      });

      // Trigger download (more reliable than clipboard across browsers/environments).
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "project-plan.png";
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
      // Some browsers cancel downloads if we revoke immediately.
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setDownloadState("downloaded");
      setTimeout(() => setDownloadState("idle"), 2000);
    } catch {
      setDownloadState("idle");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div style={{ maxWidth: "100%" }}>
        {/* Title + Copy button */}
        <div className="flex items-start justify-between mb-6 gap-4">
          <div>
            <h1 className="text-gray-900 mb-1" style={{ fontSize: 22, fontWeight: 700 }}>
              Project Plan Overview
            </h1>
            <p className="text-gray-500" style={{ fontSize: 13 }}>
              April – December 2026
            </p>
          </div>
          <button
            onClick={downloadChartAsPng}
            disabled={downloadState !== "idle"}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 14px",
              borderRadius: 8,
              border: "1px solid #e2e8f0",
              backgroundColor: downloadState === "downloaded" ? "#f0fdf4" : "#ffffff",
              color: downloadState === "downloaded" ? "#16a34a" : "#374151",
              cursor: downloadState === "idle" ? "pointer" : "default",
              fontSize: 13,
              fontWeight: 500,
              whiteSpace: "nowrap",
              flexShrink: 0,
              transition: "background-color 0.2s, color 0.2s",
            }}
          >
            {downloadState === "downloading" && <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />}
            {downloadState === "downloaded" && <Check size={14} />}
            {downloadState === "idle" && <Download size={14} />}
            {downloadState === "downloading"
              ? "Downloading…"
              : downloadState === "downloaded"
                ? "Downloaded!"
                : "Download PNG"}
          </button>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 mb-5">
          {[
            { pal: PALETTE.critical, label: "Critical path" },
            { pal: PALETTE.regular, label: "Task" },
            { pal: PALETTE.subtask, label: "Subtask" },
            { pal: PALETTE.ongoing, label: "Ongoing task" },
          ].map(({ pal, label }) => (
            <div key={label} className="flex items-center gap-1.5">
              <div
                style={{
                  width: 18,
                  height: 12,
                  borderRadius: 3,
                  backgroundColor: pal.bg,
                  border: `1.5px solid ${pal.border}`,
                }}
              />
              <span style={{ fontSize: 12, color: "#4b5563" }}>{label}</span>
            </div>
          ))}
        </div>

        {/* Chart container */}
        <ScrollArea>
          <div
            ref={containerRef}
            className="bg-white rounded-2xl border border-gray-200 w-max"
            style={{ maxWidth: "100%" }}
          >
            <div style={{ minWidth: totalWidth }}>
              {/* ── Sticky header ── */}
              <div
                className="sticky top-0 z-20 bg-white border-b-2 border-gray-200"
                style={{ display: "flex" }}
              >
                {/* Task label col */}
                <div
                  style={{
                    width: LABEL_WIDTH,
                    minWidth: LABEL_WIDTH,
                    height: MONTH_HEADER_H + WEEK_HEADER_H,
                    borderRight: "1px solid #e5e7eb",
                    display: "flex",
                    alignItems: "flex-end",
                    padding: "0 16px 6px",
                  }}
                >
                  <span style={{ fontSize: 10, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    Task
                  </span>
                </div>
                {/* Timeline header */}
                <div style={{ width: chartWidth, flexShrink: 0 }}>
                  {/* Month row */}
                  <div style={{ display: "flex", height: MONTH_HEADER_H }}>
                    {MONTHS.map((m) => {
                      const mc = MONTH_COLORS[m.name];
                      return (
                        <div
                          key={m.name}
                          style={{
                            width: m.weeks * WEEK_WIDTH,
                            height: "100%",
                            backgroundColor: mc.bg,
                            borderRight: `1px solid ${mc.border}`,
                            borderBottom: `1px solid ${mc.border}`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <span style={{ fontSize: 11, fontWeight: 700, color: "#374151" }}>
                            {m.name}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  {/* Week row */}
                  <div style={{ display: "flex", height: WEEK_HEADER_H, borderTop: "1px solid #f3f4f6" }}>
                    {Array.from({ length: TOTAL_WEEKS }).map((_, i) => {
                      const month = getMonthForWeek(i);
                      const weekInMonth = month ? i - month.startWeek + 1 : i + 1;
                      const isMonthStart = month && i === month.startWeek && i > 0;
                      return (
                        <div
                          key={i}
                          style={{
                            width: WEEK_WIDTH,
                            height: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            borderRight: "1px solid #f3f4f6",
                            borderLeft: isMonthStart ? "2px solid #d1d5db" : undefined,
                            backgroundColor: "#fafafa",
                          }}
                        >
                          <span style={{ fontSize: 10, color: "#9ca3af" }}>Wk{weekInMonth}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* ── Rows + Arrow overlay ── */}
              <div style={{ position: "relative" }}>
                {ROWS.map((row, idx) => {
                  if (row.type === "section") {
                    return null;
                  }

                  // Task row
                  const task = row as TaskDef;
                  const pal = getPalette(task);
                  const barLeft = task.startWeek * WEEK_WIDTH;
                  const barWidth = Math.max(task.durationWeeks * WEEK_WIDTH - 4, 8);
                  const barTop = (ROW_HEIGHT - BAR_HEIGHT) / 2;
                  const barH = BAR_HEIGHT;

                  return (
                    <div
                      key={task.id}
                      style={{
                        display: "flex",
                        height: ROW_HEIGHT,
                        borderBottom: "1px solid #f1f5f9",
                      }}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      {/* Name */}
                      <div
                        style={{
                          width: LABEL_WIDTH,
                          minWidth: LABEL_WIDTH,
                          display: "flex",
                          alignItems: "center",
                          paddingLeft: task.isSubtask ? 28 : 16,
                          paddingRight: 8,
                          borderRight: "1px solid #f1f5f9",
                        }}
                      >
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: task.isSubtask ? 400 : 500,
                            color: task.isSubtask ? "#6b7280" : "#1e293b",
                            overflow: "hidden",
                            whiteSpace: "nowrap",
                          }}
                          title={task.name}
                        >
                          {task.name}
                        </span>
                      </div>

                      {/* Timeline */}
                      <div style={{ width: chartWidth, position: "relative", overflow: "hidden" }}>
                        {/* Month bg stripes */}
                        {MONTHS.map((m) => {
                          const mc = MONTH_COLORS[m.name];
                          return (
                            <div
                              key={m.name}
                              style={{
                                position: "absolute",
                                left: m.startWeek * WEEK_WIDTH,
                                width: m.weeks * WEEK_WIDTH,
                                height: "100%",
                                backgroundColor: mc.bg,
                                opacity: 0.25,
                              }}
                            />
                          );
                        })}

                        {/* Week grid lines */}
                        {Array.from({ length: TOTAL_WEEKS }).map((_, i) => {
                          const isMonthBound = MONTHS.some((m) => m.startWeek === i && i > 0);
                          return (
                            <div
                              key={i}
                              style={{
                                position: "absolute",
                                left: i * WEEK_WIDTH,
                                top: 0,
                                width: isMonthBound ? 2 : 1,
                                height: "100%",
                                backgroundColor: isMonthBound ? "#cbd5e1" : "#f1f5f9",
                                zIndex: 0,
                              }}
                            />
                          );
                        })}

                        {/* Task bar */}
                        <div
                          onMouseEnter={(e) => {
                            if (task.notes) {
                              setTooltip({
                                x: e.clientX,
                                y: e.clientY,
                                title: task.name,
                                content: task.notes,
                              });
                            }
                          }}
                          onMouseMove={(e) => {
                            if (task.notes) {
                              setTooltip((prev) =>
                                prev ? { ...prev, x: e.clientX, y: e.clientY } : prev
                              );
                            }
                          }}
                          onMouseLeave={() => setTooltip(null)}
                          style={{
                            position: "absolute",
                            left: barLeft + 2,
                            top: barTop,
                            width: barWidth,
                            height: barH,
                            backgroundColor: pal.bg,
                            border: `1.5px solid ${pal.border}`,
                            borderRadius: 5,
                            cursor: task.notes ? "help" : "default",
                            zIndex: 1,
                            display: "flex",
                            alignItems: "center",
                            paddingLeft: 6,
                            overflow: "hidden",
                            ...(task.isOngoing
                              ? {
                                backgroundImage: `repeating-linear-gradient(
                                  45deg,
                                  transparent,
                                  transparent 5px,
                                  #05966940 5px,
                                  #05966940 10px
                                )`,
                              }
                              : {}),
                          }}
                        >
                          {task.durationWeeks >= 1 && (
                            <span
                              style={{
                                fontSize: 10,
                                fontWeight: 700,
                                color: pal.text,
                                whiteSpace: "nowrap",
                              }}
                            >
                              {task.durationWeeks}W
                              {task.isCritical && (
                                <span style={{ marginLeft: 3, fontSize: 9, opacity: 0.8 }}>★</span>
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

              </div>

              {/* Bottom padding row */}
              <div style={{ height: 12, backgroundColor: "#fff" }} />
            </div>

          </div>
          <ScrollBar orientation="horizontal" />


        </ScrollArea>

        {/* Hint */}
        <p style={{ fontSize: 11, color: "#9ca3af", marginTop: 8 }}>
          Hover a task for details &nbsp;·&nbsp; Horizontal scrolling available
        </p>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="fixed z-50 pointer-events-none"
          style={{
            left: tooltip.x + 14,
            top: tooltip.y - 10,
            backgroundColor: "#1e293b",
            color: "#f8fafc",
            borderRadius: 8,
            padding: "8px 12px",
            maxWidth: 280,
            border: "1px solid #334155",
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 2, color: "#e2e8f0" }}>
            {tooltip.title}
          </div>
          <div style={{ fontSize: 11, color: "#94a3b8", lineHeight: 1.4 }}>
            {tooltip.content}
          </div>
        </div>
      )}
    </div>
  );
}
