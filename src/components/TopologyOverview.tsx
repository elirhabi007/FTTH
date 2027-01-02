import React, { useMemo } from 'react';
import { ArrowUpRight, Cable, GitFork } from 'lucide-react';
import { Feeder, FtthItems } from '../types/ftth';
import { boxFeeder, tubeFeeder } from '../core/ftthLogic';

interface TopologyOverviewProps {
  items: FtthItems;
  onOpenFeeder: (feederId: number) => void;
  onOpenJoinBox: (branchFeederId: number) => void;
}

interface PositionedNode {
  feeder: Feeder;
  isBranch: boolean;
  parentId: number | null;
  x: number;
  y: number;
  jbX?: number;
  jbY?: number;
  parentAnchorX?: number;
  parentAnchorY?: number;
  coreCount: number;
  odpCount: number;
  parentCoreCount: number;
  mappedCount: number;
}

const FEEDER_W = 212;
const FEEDER_H = 74;
const JB_W = 128;
const JB_H = 54;
const COL_GAP = 72;
const JB_GAP = 44;
const ROW_STEP = 110;
const PAD_X = 40;
const PAD_Y = 72;

export const TopologyOverview: React.FC<TopologyOverviewProps> = ({
  items,
  onOpenFeeder,
  onOpenJoinBox,
}) => {
  const layout = useMemo(() => {
    const visibleFeeders = items.feeders.filter((f) => !f.sembunyi);
    const visibleIds = new Set(visibleFeeders.map((f) => f.id));

    const coreCountOf = (fid: number) => {
      const tubeIds = new Set(tubeFeeder(items, fid).map((t) => t.id));
      return items.cables.filter((c) => tubeIds.has(c.tubeId)).length;
    };

    const childrenMap = new Map<number, Feeder[]>();
    const roots: Feeder[] = [];

    visibleFeeders.forEach((f) => {
      if (f.indukId !== null && f.indukId !== undefined && visibleIds.has(f.indukId)) {
        const list = childrenMap.get(f.indukId) || [];
        list.push(f);
        childrenMap.set(f.indukId, list);
      } else {
        roots.push(f);
      }
    });

    const subtreeHeight = (feeder: Feeder): number => {
      const children = childrenMap.get(feeder.id) || [];
      if (children.length === 0) return ROW_STEP;
      return children.reduce((sum, ch) => sum + subtreeHeight(ch), 0);
    };

    const nodes: PositionedNode[] = [];
    let nextRootY = PAD_Y;
    let maxX = PAD_X + FEEDER_W;

    const visit = (
      feeder: Feeder,
      depth: number,
      startY: number,
      parentNode: PositionedNode | null
    ): PositionedNode => {
      const x =
        depth === 0
          ? PAD_X
          : (parentNode?.x ?? PAD_X) + FEEDER_W + COL_GAP + JB_W + JB_GAP;

      const isBranch = parentNode !== null;
      const coreCount = coreCountOf(feeder.id);
      const odpCount = boxFeeder(items, feeder.id).length;
      const parentCoreCount = parentNode ? coreCountOf(parentNode.feeder.id) : 0;
      const mappedCount = feeder.peta.filter((m) => m.i !== null && m.a !== null).length;

      const node: PositionedNode = {
        feeder,
        isBranch,
        parentId: parentNode?.feeder.id ?? null,
        x,
        y: startY,
        coreCount,
        odpCount,
        parentCoreCount,
        mappedCount,
      };

      nodes.push(node);
      maxX = Math.max(maxX, x + FEEDER_W + PAD_X);

      const children = childrenMap.get(feeder.id) || [];
      if (children.length > 0) {
        let childY = startY;
        const placedChildren: PositionedNode[] = [];
        children.forEach((child) => {
          const chHeight = subtreeHeight(child);
          placedChildren.push(visit(child, depth + 1, childY, node));
          childY += chHeight;
        });
        // Center parent vertically across its direct children:
        // 1 child -> exact same Y (straight line); 2+ children -> symmetric split.
        const firstY = placedChildren[0].y;
        const lastY = placedChildren[placedChildren.length - 1].y;
        node.y = (firstY + lastY) / 2;

        // Recompute each child's parentAnchorY now that parent node.y is finalized.
        placedChildren.forEach((chNode) => {
          chNode.parentAnchorX = node.x + FEEDER_W;
          chNode.parentAnchorY = node.y + FEEDER_H / 2;
        });
      }

      if (parentNode) {
        node.parentAnchorX = parentNode.x + FEEDER_W;
        node.parentAnchorY = parentNode.y + FEEDER_H / 2;
        node.jbX = parentNode.x + FEEDER_W + COL_GAP;
        node.jbY = node.y + (FEEDER_H - JB_H) / 2;
      }

      return node;
    };

    roots.forEach((r, idx) => {
      if (idx > 0) nextRootY += 28;
      const h = subtreeHeight(r);
      visit(r, 0, nextRootY, null);
      nextRootY += h;
    });

    const height = Math.max(220, nextRootY + PAD_Y - 24);
    const width = Math.max(720, maxX);
    const jbTotal = nodes.filter((n) => n.isBranch).length;

    return {
      nodes,
      width,
      height,
      feederTotal: nodes.length,
      jbTotal,
      hiddenCount: items.feeders.length - visibleFeeders.length,
    };
  }, [items]);

  return (
    <div
      data-testid="topology-overview"
      className="drafting-paper relative flex h-full w-full flex-col overflow-auto"
    >
      {/* Clean floating legend bar */}
      <div className="pointer-events-none sticky left-0 top-0 z-10 flex flex-wrap items-center justify-between gap-2 px-4 pt-3">
        <div className="pointer-events-auto flex items-center gap-3 rounded-lg border border-line2/25 bg-panel/95 px-3 py-1.5 text-[11px] text-muted shadow-sm backdrop-blur">
          <span className="font-semibold text-txt">Semua Jalur</span>
          <span className="h-3.5 w-px bg-line" />
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <Cable className="h-3.5 w-3.5 text-biru" />
            <strong className="text-txt">{layout.feederTotal}</strong> Feeder
          </span>
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <GitFork className="h-3.5 w-3.5 text-hijau" />
            <strong className="text-txt">{layout.jbTotal}</strong> Join Box
          </span>
          <span className="hidden h-3.5 w-px bg-line sm:inline-block" />
          <span className="hidden text-dim sm:inline">
            Klik ikon Feeder atau Join Box untuk membuka isinya
          </span>
        </div>
        {layout.hiddenCount > 0 && (
          <div className="rounded-md border border-line2/25 bg-panel/90 px-2.5 py-1 text-[10.5px] text-dim shadow-sm">
            {layout.hiddenCount} feeder disembunyikan
          </div>
        )}
      </div>

      {/* Scrollable safely-centered diagram */}
      <div className="flex flex-1 p-4">
        {layout.nodes.length === 0 ? (
          <div className="m-auto max-w-sm rounded-lg border border-line2/30 bg-white/95 p-6 text-center text-[#1C2735] shadow-sm">
            <h2 className="font-display text-lg font-bold text-[#0B1017]">
              Semua feeder sedang disembunyikan
            </h2>
            <p className="mt-1.5 text-[12px] leading-relaxed text-[#4A5B6F]">
              Tampilkan kembali feeder dari panel kiri untuk melihat ikon feeder dan join box.
            </p>
          </div>
        ) : (
          <div
            className="relative m-auto shrink-0"
            style={{ width: `${layout.width}px`, height: `${layout.height}px` }}
          >
            {/* Orthogonal SVG connector lines */}
            <svg
              className="pointer-events-none absolute inset-0"
              width={layout.width}
              height={layout.height}
              viewBox={`0 0 ${layout.width} ${layout.height}`}
              aria-hidden="true"
            >
              {layout.nodes.map((node) => {
                if (
                  !node.isBranch ||
                  node.parentAnchorX === undefined ||
                  node.parentAnchorY === undefined ||
                  node.jbX === undefined ||
                  node.jbY === undefined
                ) {
                  return null;
                }
                const px = node.parentAnchorX;
                const py = node.parentAnchorY;
                const jx = node.jbX;
                const jy = node.jbY + JB_H / 2;
                const fx = node.x;
                const fy = node.y + FEEDER_H / 2;
                const trunkX = px + Math.round(COL_GAP * 0.5);
                const pathToJb =
                  Math.abs(py - jy) < 0.5
                    ? `M ${px} ${py} L ${jx} ${jy}`
                    : `M ${px} ${py} L ${trunkX} ${py} L ${trunkX} ${jy} L ${jx} ${jy}`;
                const pathToFeeder = `M ${jx + JB_W} ${jy} L ${fx} ${fy}`;

                return (
                  <g key={`edge-${node.feeder.id}`}>
                    <path
                      d={pathToJb}
                      fill="none"
                      stroke={node.feeder.warna}
                      strokeWidth={2.2}
                      strokeDasharray="6 4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={0.85}
                    />
                    <circle cx={px} cy={py} r={3.5} fill={node.feeder.warna} />
                    <path
                      d={pathToFeeder}
                      fill="none"
                      stroke={node.feeder.warna}
                      strokeWidth={2.4}
                      strokeLinecap="round"
                    />
                    <polygon
                      points={`${fx - 7},${fy - 4} ${fx},${fy} ${fx - 7},${fy + 4}`}
                      fill={node.feeder.warna}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Interactive Join Box (JB) icon nodes */}
            {layout.nodes.map((node) => {
              if (!node.isBranch || node.jbX === undefined || node.jbY === undefined) return null;
              const f = node.feeder;
              const distLabel = `${Math.round(f.joinJarak || 0).toLocaleString('id-ID')} m`;
              return (
                <button
                  key={`jb-${f.id}`}
                  type="button"
                  data-testid={`overview-jb-${f.id}`}
                  onClick={() => onOpenJoinBox(f.id)}
                  title={`Buka Join Box ${f.nama} (${node.mappedCount} core tersambung)`}
                  style={{
                    left: `${node.jbX}px`,
                    top: `${node.jbY}px`,
                    width: `${JB_W}px`,
                    height: `${JB_H}px`,
                    borderColor: f.warna,
                  }}
                  className="group absolute flex items-center gap-2 rounded-lg border-2 bg-white px-2.5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-biru"
                >
                  <span
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-white"
                    style={{ backgroundColor: f.warna }}
                  >
                    <GitFork className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-mono text-[10.5px] font-bold tracking-wide text-[#0B1017]">
                      JB · {node.parentCoreCount}→{node.coreCount}C
                    </span>
                    <span className="block truncate font-mono text-[9.5px] text-[#516276]">
                      {distLabel}
                    </span>
                  </span>
                </button>
              );
            })}

            {/* Interactive Feeder icon nodes */}
            {layout.nodes.map((node) => {
              const f = node.feeder;
              return (
                <button
                  key={`feeder-${f.id}`}
                  type="button"
                  data-testid={`overview-feeder-${f.id}`}
                  onClick={() => onOpenFeeder(f.id)}
                  title={`Buka isi ${f.nama}`}
                  style={{
                    left: `${node.x}px`,
                    top: `${node.y}px`,
                    width: `${FEEDER_W}px`,
                    height: `${FEEDER_H}px`,
                  }}
                  className="group absolute flex items-center gap-3 overflow-hidden rounded-xl border border-[#CBD5E1] bg-panel px-3 text-left shadow-md transition hover:-translate-y-0.5 hover:border-biru hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-biru"
                >
                  {/* Color stripe on left */}
                  <span
                    className="absolute bottom-0 left-0 top-0 w-1.5"
                    style={{ backgroundColor: f.warna }}
                  />
                  {/* Feeder icon badge */}
                  <span
                    className="ml-1 grid h-10 w-10 shrink-0 place-items-center rounded-lg text-white shadow-sm"
                    style={{ backgroundColor: f.warna }}
                  >
                    <Cable className="h-5 w-5" />
                  </span>
                  {/* Label + compact stats */}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display text-[14.5px] font-bold leading-tight text-txt">
                      {f.nama}
                    </span>
                    <span className="mt-1 block truncate font-mono text-[10.5px] text-muted">
                      {node.coreCount} Core · {node.odpCount} ODP
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-dim transition group-hover:text-txt" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
