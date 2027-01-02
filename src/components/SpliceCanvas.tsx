import React, { useEffect, useRef, useState } from 'react';
import { Minus, Plus, Maximize2 } from 'lucide-react';
import {
  FtthItems,
  OdpBox,
  SpliceConnector,
  JumperLink,
  ToolMode,
  ViewState,
  WARNA_LAIN,
} from '../types/ftth';
import {
  BOX_H,
  CORE_W,
  HEADER_H,
  LEBAR_BLOK,
  MARGIN_KIRI,
  ODP_SPACING,
  PAD_RINGKAS,
  PORT_SIZE,
  SNAP,
  WORLD_INFINITY,
  boxFeeder,
  boxTampil,
  cableYFromLayout,
  centerOf,
  computeSegments,
  connPath,
  coreTampil,
  dayaODP,
  distToPath,
  feederById,
  feederLolos,
  fmtDb,
  gapTampilAntar,
  getPortPos,
  hitungLayout,
  isRingkas,
  linkPath,
  mutuDaya,
  portBebas,
  portTaken,
  rantaiTeks,
  spliceCount,
  tahapDari,
  tahapRingkas,
  tataPort,
  totalNetworkMeters,
  tubeFeeder,
  tubeOf,
  warnaPort,
  xDokAkhir,
  xMulaiCable,
  xMulaiFeeder,
} from '../core/ftthLogic';

interface SpliceCanvasProps {
  items: FtthItems;
  mode: ToolMode;
  view: ViewState;
  fokusCore: number | null;
  fokusBox: number | null;
  fokusBoxCores: Set<number>;
  onViewChange: (v: ViewState) => void;
  onPlaceFirstFeeder: (worldY: number) => void;
  onAddBoxAt: (worldX: number, worldY: number) => void;
  onOpenSplitterMenu: (box: OdpBox, clientX: number, clientY: number) => void;
  onCloseSplitterMenu: () => void;
  onAddConnector: (
    cableId: number,
    boxId: number,
    portType: 'in' | 'out',
    portIdx: number,
    dir: 'left' | 'right',
    wantX?: number
  ) => void;
  onAddLink: (
    a: { boxId: number; portType: 'in' | 'out'; portIdx: number },
    b: { boxId: number; portType: 'in' | 'out'; portIdx: number }
  ) => void;
  onDeleteConnector: (conn: SpliceConnector) => void;
  onDeleteLink: (link: JumperLink) => void;
  onFlipConnectorDir: (connId: number) => void;
  onDeleteBox: (box: OdpBox) => void;
  onMoveBox: (boxId: number, newX: number, targetIdx: number) => void;
  onNotify: (text: string, tone?: 'info' | 'warn' | 'ok' | 'err') => void;
  onFitAll: () => void;
}

const PETA_T = 40;
const PETA_M = 16;

export const SpliceCanvas: React.FC<SpliceCanvasProps> = ({
  items,
  mode,
  view,
  fokusCore,
  fokusBox,
  fokusBoxCores,
  onViewChange,
  onPlaceFirstFeeder,
  onAddBoxAt,
  onOpenSplitterMenu,
  onCloseSplitterMenu,
  onAddConnector,
  onAddLink,
  onDeleteConnector,
  onDeleteLink,
  onFlipConnectorDir,
  onDeleteBox,
  onMoveBox,
  onNotify,
  onFitAll,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 960, h: 640 });
  const [spacePressed, setSpacePressed] = useState(false);

  const interactionRef = useRef<{
    isPanning: boolean;
    seretPeta: boolean;
    isDraggingSplice: boolean;
    dragStart:
      | { type: 'cable'; cableId: number; x: number; y: number }
      | {
          type: 'port';
          boxId: number;
          portType: 'in' | 'out';
          portIdx: number;
          x: number;
          y: number;
        }
      | null;
    dragBox: {
      id: number;
      feederId: number | null;
      grabDx: number;
      origX: number;
      curX: number;
      moved: boolean;
      targetIdx: number;
    } | null;
    lastMouse: { x: number; y: number };
    cursorWorld: { x: number; y: number } | null;
    hoveredConnId: number | null;
    hoveredLinkId: number | null;
    hoverBoxHeader: number | null;
    hoverBoxBody: number | null;
  }>({
    isPanning: false,
    seretPeta: false,
    isDraggingSplice: false,
    dragStart: null,
    dragBox: null,
    lastMouse: { x: 0, y: 0 },
    cursorWorld: null,
    hoveredConnId: null,
    hoveredLinkId: null,
    hoverBoxHeader: null,
    hoverBoxBody: null,
  });

  const viewRef = useRef(view);
  viewRef.current = view;

  const itemsRef = useRef(items);
  itemsRef.current = items;

  const sizeRef = useRef(size);
  sizeRef.current = size;

  const [, forceRepaint] = useState(0);
  const scheduleDraw = () => forceRepaint((n) => n + 1);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      setSize({
        w: Math.max(320, Math.floor(rect.width)),
        h: Math.max(240, Math.floor(rect.height)),
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        setSpacePressed(true);
        e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setSpacePressed(false);
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const toWorld = (clientX: number, clientY: number) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const { scale, offsetX, offsetY } = viewRef.current;
    return {
      x: (clientX - rect.left - offsetX) / scale,
      y: (clientY - rect.top - offsetY) / scale,
    };
  };

  const toCanvas = (clientX: number, clientY: number) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const getPetaBox = () => ({
    x1: PETA_M,
    x2: sizeRef.current.w - PETA_M,
    y1: sizeRef.current.h - PETA_T - 10,
    y2: sizeRef.current.h - 10,
  });

  const getPetaRange = (it: FtthItems) => {
    const a = MARGIN_KIRI - 40;
    return { a, b: Math.max(a + 400, xDokAkhir(it) + 40) };
  };

  const petaAktif = (it: FtthItems) => it.boxes.filter((b) => boxTampil(it, b)).length >= 2;

  const petaHit = (px: number, py: number) => {
    if (!petaAktif(itemsRef.current)) return false;
    const k = getPetaBox();
    return px >= k.x1 && px <= k.x2 && py >= k.y1 && py <= k.y2;
  };

  const petaJump = (px: number) => {
    const k = getPetaBox();
    const r = getPetaRange(itemsRef.current);
    const wx = r.a + ((px - k.x1) / (k.x2 - k.x1)) * (r.b - r.a);
    const v = viewRef.current;
    onViewChange({
      ...v,
      offsetX: sizeRef.current.w / 2 - wx * v.scale,
    });
  };

  // Hit tests
  const headerHit = (w: { x: number; y: number }) => {
    const it = itemsRef.current;
    for (const b of it.boxes) {
      const bx =
        interactionRef.current.dragBox?.id === b.id
          ? interactionRef.current.dragBox.curX
          : b.x;
      if (
        boxTampil(it, b) &&
        w.x >= bx &&
        w.x <= bx + b.w &&
        w.y >= b.y &&
        w.y <= b.y + HEADER_H
      ) {
        return b;
      }
    }
    return null;
  };

  const bodyHit = (w: { x: number; y: number }) => {
    const it = itemsRef.current;
    for (const b of it.boxes) {
      if (
        boxTampil(it, b) &&
        w.x >= b.x &&
        w.x <= b.x + b.w &&
        w.y > b.y + HEADER_H &&
        w.y < b.y + b.h - 22
      ) {
        return b;
      }
    }
    return null;
  };

  const portHit = (w: { x: number; y: number }) => {
    const it = itemsRef.current;
    const tol = 24 / viewRef.current.scale;
    for (const box of it.boxes) {
      if (!boxTampil(it, box)) continue;
      const inP = getPortPos(it, box, 'in');
      if (Math.hypot(w.x - inP.x, w.y - inP.y) < tol) {
        return { boxId: box.id, portType: 'in' as const, portIdx: 0, x: inP.x, y: inP.y };
      }
      for (let i = 0; i < box.numOutputs; i++) {
        const oP = getPortPos(it, box, 'out', i);
        if (Math.hypot(w.x - oP.x, w.y - oP.y) < tol) {
          return { boxId: box.id, portType: 'out' as const, portIdx: i, x: oP.x, y: oP.y };
        }
      }
    }
    return null;
  };

  const cableHit = (w: { x: number; y: number }) => {
    const it = itemsRef.current;
    const L = hitungLayout(it);
    const tol = 12 / viewRef.current.scale;
    const xa = xDokAkhir(it);
    for (const cable of it.cables) {
      if (!coreTampil(it, cable)) continue;
      const cy = cableYFromLayout(L, cable.id);
      if (Math.abs(w.y - cy) > tol) continue;
      const xm = Math.max(MARGIN_KIRI, xMulaiCable(it, cable));
      for (const s of computeSegments(it, cable, it.connectors)) {
        if (w.x >= Math.max(s.x1, xm) && w.x <= Math.min(s.x2, xa)) return cable;
      }
    }
    return null;
  };

  const connectorHit = (w: { x: number; y: number }) => {
    const it = itemsRef.current;
    const L = hitungLayout(it);
    const tol = 9 / viewRef.current.scale;
    for (const conn of it.connectors) {
      const path = connPath(it, L, conn);
      if (path && distToPath(path, w) < tol) return conn;
    }
    return null;
  };

  const linkHit = (w: { x: number; y: number }) => {
    const it = itemsRef.current;
    const L = hitungLayout(it);
    const tol = 9 / viewRef.current.scale;
    for (const l of it.links) {
      const path = linkPath(it, L, l);
      if (path && distToPath(path, w) < tol) return l;
    }
    return null;
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const kk = toCanvas(e.clientX, e.clientY);
    const ir = interactionRef.current;
    ir.lastMouse = { x: e.clientX, y: e.clientY };

    if (e.button === 0 && petaHit(kk.x, kk.y)) {
      ir.seretPeta = true;
      petaJump(kk.x);
      return;
    }

    const w = toWorld(e.clientX, e.clientY);

    if (e.button === 2) {
      const hitConn = connectorHit(w);
      if (hitConn) {
        e.preventDefault();
        onDeleteConnector(hitConn);
        return;
      }
      const hitLink = linkHit(w);
      if (hitLink) {
        e.preventDefault();
        onDeleteLink(hitLink);
        return;
      }
      const hbox = bodyHit(w) || headerHit(w);
      if (hbox) {
        e.preventDefault();
        onDeleteBox(hbox);
        return;
      }
      ir.isPanning = true;
      scheduleDraw();
      return;
    }

    if (spacePressed && e.button === 0) {
      ir.isPanning = true;
      scheduleDraw();
      return;
    }

    onCloseSplitterMenu();

    const hb = headerHit(w);
    if (hb) {
      onOpenSplitterMenu(hb, e.clientX, e.clientY);
      return;
    }

    const bb = bodyHit(w);
    if (bb) {
      const siblings = boxFeeder(itemsRef.current, bb.feederId);
      ir.dragBox = {
        id: bb.id,
        feederId: bb.feederId,
        grabDx: w.x - bb.x,
        origX: bb.x,
        curX: bb.x,
        moved: false,
        targetIdx: siblings.indexOf(bb),
      };
      scheduleDraw();
      return;
    }

    if (mode === 'select') {
      ir.isPanning = true;
      scheduleDraw();
      return;
    }

    if (mode === 'cable') {
      if (itemsRef.current.cables.length > 0) {
        ir.isPanning = true;
        scheduleDraw();
        return;
      }
      onPlaceFirstFeeder(w.y);
    } else if (mode === 'box') {
      // Single click/drag pans safely; ODP placement requires double-click on empty canvas.
      ir.isPanning = true;
      scheduleDraw();
    } else if (mode === 'connect') {
      if (isRingkas(itemsRef.current)) {
        onNotify('Splicing memerlukan tampilan kotak Lengkap.', 'warn');
        return;
      }
      const ph = portHit(w);
      if (ph) {
        ir.isDraggingSplice = true;
        ir.dragStart = {
          type: 'port',
          boxId: ph.boxId,
          portType: ph.portType,
          portIdx: ph.portIdx,
          x: ph.x,
          y: ph.y,
        };
        scheduleDraw();
        return;
      }
      const ch = cableHit(w);
      if (ch) {
        const L = hitungLayout(itemsRef.current);
        ir.isDraggingSplice = true;
        ir.dragStart = {
          type: 'cable',
          cableId: ch.id,
          x: w.x,
          y: cableYFromLayout(L, ch.id),
        };
        scheduleDraw();
      } else {
        ir.isPanning = true;
        scheduleDraw();
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const ir = interactionRef.current;
    const kk = toCanvas(e.clientX, e.clientY);

    if (ir.seretPeta) {
      petaJump(kk.x);
      return;
    }

    const w = toWorld(e.clientX, e.clientY);

    if (ir.dragBox) {
      const box = itemsRef.current.boxes.find((b) => b.id === ir.dragBox!.id);
      if (box) {
        const nx = Math.round((w.x - ir.dragBox.grabDx) / SNAP) * SNAP;
        if (nx !== ir.dragBox.curX) {
          ir.dragBox.curX = nx;
          ir.dragBox.moved = true;
        }
        const others = boxFeeder(itemsRef.current, box.feederId).filter((b) => b.id !== box.id);
        const cx = ir.dragBox.curX + box.w / 2;
        const t = others.findIndex((b) => cx < centerOf(b));
        ir.dragBox.targetIdx = t === -1 ? others.length : t;
      }
      ir.lastMouse = { x: e.clientX, y: e.clientY };
      scheduleDraw();
      return;
    }

    if (ir.isPanning) {
      const dx = e.clientX - ir.lastMouse.x;
      const dy = e.clientY - ir.lastMouse.y;
      ir.lastMouse = { x: e.clientX, y: e.clientY };
      if (canvasRef.current) canvasRef.current.style.cursor = 'grabbing';
      const v = viewRef.current;
      onViewChange({ ...v, offsetX: v.offsetX + dx, offsetY: v.offsetY + dy });
      return;
    }

    if (ir.isDraggingSplice) {
      ir.lastMouse = { x: e.clientX, y: e.clientY };
      scheduleDraw();
      return;
    }

    const prevC = ir.hoveredConnId;
    const prevL = ir.hoveredLinkId;
    const prevH = ir.hoverBoxHeader;
    const prevB = ir.hoverBoxBody;
    ir.hoveredConnId = connectorHit(w)?.id ?? null;
    ir.hoveredLinkId = linkHit(w)?.id ?? null;
    ir.hoverBoxHeader = headerHit(w)?.id ?? null;
    ir.hoverBoxBody = bodyHit(w)?.id ?? null;
    ir.lastMouse = { x: e.clientX, y: e.clientY };
    const overPeta = petaHit(kk.x, kk.y);
    ir.cursorWorld = mode === 'box' && !overPeta ? w : null;

    if (canvasRef.current) {
      if (overPeta) canvasRef.current.style.cursor = 'pointer';
      else if (spacePressed) canvasRef.current.style.cursor = 'grab';
      else if (ir.hoverBoxBody !== null) canvasRef.current.style.cursor = 'ew-resize';
      else if (
        ir.hoverBoxHeader !== null ||
        ir.hoveredConnId !== null ||
        ir.hoveredLinkId !== null
      ) {
        canvasRef.current.style.cursor = 'pointer';
      } else if (mode === 'box') {
        canvasRef.current.style.cursor = 'crosshair';
      } else if (mode === 'cable') {
        canvasRef.current.style.cursor =
          itemsRef.current.cables.length === 0 ? 'crosshair' : 'grab';
      } else if (mode === 'connect') {
        canvasRef.current.style.cursor = 'default';
      } else {
        canvasRef.current.style.cursor = 'grab';
      }
    }

    if (
      mode === 'box' ||
      prevC !== ir.hoveredConnId ||
      prevL !== ir.hoveredLinkId ||
      prevH !== ir.hoverBoxHeader ||
      prevB !== ir.hoverBoxBody
    ) {
      scheduleDraw();
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const ir = interactionRef.current;
    if (ir.seretPeta) {
      ir.seretPeta = false;
      return;
    }
    if (ir.isPanning) {
      ir.isPanning = false;
      scheduleDraw();
      return;
    }
    if (ir.dragBox) {
      const db = ir.dragBox;
      ir.dragBox = null;
      if (db.moved) {
        onMoveBox(db.id, db.curX, db.targetIdx);
      } else {
        scheduleDraw();
      }
      return;
    }
    if (ir.isDraggingSplice && ir.dragStart) {
      const ds = ir.dragStart;
      ir.isDraggingSplice = false;
      ir.dragStart = null;
      const w = toWorld(e.clientX, e.clientY);

      if (ds.type === 'cable') {
        const tgt = portHit(w);
        if (tgt) {
          onAddConnector(ds.cableId, tgt.boxId, tgt.portType, tgt.portIdx, 'left');
        }
      } else if (ds.type === 'port') {
        const tgt = portHit(w);
        if (
          tgt &&
          !(
            tgt.boxId === ds.boxId &&
            tgt.portType === ds.portType &&
            tgt.portIdx === ds.portIdx
          )
        ) {
          onAddLink(ds, tgt);
        } else {
          const ch = cableHit(w);
          if (ch) {
            onAddConnector(ch.id, ds.boxId, ds.portType, ds.portIdx, 'right', w.x);
          }
        }
      }
      scheduleDraw();
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const kk = toCanvas(e.clientX, e.clientY);
    if (petaHit(kk.x, kk.y)) return;
    const w = toWorld(e.clientX, e.clientY);
    const hit = connectorHit(w);
    if (hit) {
      onFlipConnectorDir(hit.id);
      return;
    }
    if (mode === 'box' && !headerHit(w) && !bodyHit(w)) {
      onAddBoxAt(w.x, w.y);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    onCloseSplitterMenu();
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    const v = viewRef.current;
    const ns = Math.min(Math.max(v.scale * factor, 0.08), 4.0);
    const k = toCanvas(e.clientX, e.clientY);
    onViewChange({
      scale: ns,
      offsetX: k.x - (k.x - v.offsetX) * (ns / v.scale),
      offsetY: k.y - (k.y - v.offsetY) * (ns / v.scale),
    });
  };

  const adjustZoom = (factor: number) => {
    const v = viewRef.current;
    const ns = Math.min(Math.max(v.scale * factor, 0.1), 3.5);
    const cx = size.w / 2;
    const cy = size.h / 2;
    onViewChange({
      scale: ns,
      offsetX: cx - (cx - v.offsetX) * (ns / v.scale),
      offsetY: cy - (cy - v.offsetY) * (ns / v.scale),
    });
  };

  // Draw routine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(size.w * dpr);
    canvas.height = Math.floor(size.h * dpr);
    canvas.style.width = `${size.w}px`;
    canvas.style.height = `${size.h}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size.w, size.h);

    const { scale, offsetX, offsetY } = view;
    const ir = interactionRef.current;
    const L = hitungLayout(items);
    const ring = isRingkas(items);

    const terangCore = (cableId: number) => {
      if (fokusBox !== null) return fokusBoxCores.has(cableId);
      if (fokusCore !== null) return fokusCore === cableId;
      return true;
    };
    const terangBox = (boxId: number) => fokusBox === null || fokusBox === boxId;

    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    const vx1 = -offsetX / scale;
    const vx2 = (size.w - offsetX) / scale;
    const xEnd = xDokAkhir(items);

    // 1. Folded feeder ribbons
    L.lajur.forEach((l) => {
      if (!l.lipatFeeder || !feederLolos(items, l.feeder)) return;
      const tubes = tubeFeeder(items, l.feeder.id);
      const cables = items.cables.filter((c) => tubes.some((t) => t.id === c.tubeId));
      const nS = cables.reduce((a, c) => a + spliceCount(items, c.id), 0);
      ctx.lineCap = 'butt';
      ctx.lineWidth = 14;
      ctx.strokeStyle = l.feeder.warna;
      ctx.beginPath();
      ctx.moveTo(MARGIN_KIRI, l.y);
      ctx.lineTo(xEnd, l.y);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.moveTo(MARGIN_KIRI, l.y);
      ctx.lineTo(xEnd, l.y);
      ctx.stroke();
      const txt = `${l.feeder.nama}  ·  ${tubes.length} tube  ·  ${cables.length} core  ·  ${nS} splice`;
      ctx.font = '600 11px Archivo, system-ui, sans-serif';
      ctx.textAlign = 'left';
      const tw = ctx.measureText(txt).width + 16;
      ctx.fillStyle = '#141C27';
      ctx.beginPath();
      ctx.roundRect(Math.max(MARGIN_KIRI, vx1 + 12), l.y - 26, tw, 18, 4);
      ctx.fill();
      ctx.fillStyle = '#E6EDF5';
      ctx.fillText(txt, Math.max(MARGIN_KIRI, vx1 + 12) + 8, l.y - 13);
    });

    // 2. Folded tube ribbons
    L.lajur.forEach((l) => {
      if (!l.lipat || !l.tube) return;
      const isi = items.cables.filter((c) => c.tubeId === l.tube!.id);
      const nS = isi.reduce((a, c) => a + spliceCount(items, c.id), 0);
      const xm = Math.max(MARGIN_KIRI, xMulaiFeeder(items, l.feeder));
      ctx.lineCap = 'butt';
      ctx.lineWidth = 11;
      ctx.strokeStyle = l.tube.warna;
      ctx.beginPath();
      ctx.moveTo(xm, l.y);
      ctx.lineTo(xEnd, l.y);
      ctx.stroke();
      const txt = `${l.tube.nama}  ·  ${isi.length} core  ·  ${nS} splice`;
      ctx.font = '600 10.5px Archivo, system-ui, sans-serif';
      ctx.textAlign = 'left';
      const tw = ctx.measureText(txt).width + 14;
      const lx = Math.max(xm, vx1 + 12);
      ctx.fillStyle = '#141C27';
      ctx.beginPath();
      ctx.roundRect(lx, l.y - 23, tw, 17, 4);
      ctx.fill();
      ctx.fillStyle = '#E6EDF5';
      ctx.fillText(txt, lx + 7, l.y - 11);
    });

    // 3. Feeder band left margin bars (labels rendered after splices so wires never cross text)
    L.pita.forEach((p) => {
      if (p.feeder.lipat || !feederLolos(items, p.feeder)) return;
      const xm = Math.max(MARGIN_KIRI, xMulaiFeeder(items, p.feeder));
      ctx.fillStyle = p.feeder.warna;
      ctx.fillRect(xm - 10, p.atas - 6, 4, p.bawah - p.atas + 12);
    });

    // 4. Join box vertical dashed connectors (label pill & square node rendered after ODP boxes)
    L.pita.forEach((p) => {
      const f = p.feeder;
      if (f.indukId === null || f.indukId === undefined) return;
      const induk = feederById(items, f.indukId);
      if (!induk || !feederLolos(items, f)) return;
      const pi = L.pita.find((q) => q.feeder.id === induk.id);
      const x = xMulaiFeeder(items, f);
      if (x === -WORLD_INFINITY) return;

      const yAtas = pi ? pi.bawah + 8 : p.atas - 48;
      const yBawah = p.atas - 8;
      ctx.strokeStyle = f.warna;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(x, yAtas);
      ctx.lineTo(x, yBawah);
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // 5. Optical fiber cores
    items.cables.forEach((cable) => {
      if (!coreTampil(items, cable)) return;
      const cy = cableYFromLayout(L, cable.id);
      const xStart = Math.max(MARGIN_KIRI, xMulaiCable(items, cable));
      ctx.globalAlpha = terangCore(cable.id) ? 1 : 0.14;
      const isWhite = cable.color.toLowerCase() === '#c9c9c9';

      computeSegments(items, cable, items.connectors).forEach((seg) => {
        if (seg.x2 < vx1 - 50 || seg.x1 > vx2 + 50) return;
        const a = Math.max(seg.x1, vx1 - 50, xStart);
        const b = Math.min(seg.x2, vx2 + 50, xEnd);
        if (b <= a) return;
        ctx.lineCap = 'butt';
        if (isWhite) {
          ctx.lineWidth = CORE_W + 2;
          ctx.strokeStyle = '#8d9497';
          ctx.beginPath();
          ctx.moveTo(a, cy);
          ctx.lineTo(b, cy);
          ctx.stroke();
        }
        ctx.lineWidth =
          fokusCore === cable.id || (fokusBox !== null && fokusBoxCores.has(cable.id))
            ? CORE_W + 2.5
            : CORE_W;
        ctx.strokeStyle = cable.color;
        ctx.beginPath();
        ctx.moveTo(a, cy);
        ctx.lineTo(b, cy);
        ctx.stroke();
      });

      // End caps & left core index
      [xStart, xEnd].forEach((xu) => {
        ctx.fillStyle = cable.color;
        ctx.fillRect(xu - 1, cy - CORE_W, 2, CORE_W * 2);
      });
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#4A5B6F';
      ctx.fillText(String(cable.coreId), xStart - 16, cy + 3);
      ctx.globalAlpha = 1;
    });

    // 6. Jumper links between ODPs
    items.links.forEach((link) => {
      const ba = items.boxes.find((b) => b.id === link.aBoxId);
      const bb = items.boxes.find((b) => b.id === link.bBoxId);
      if (!ba || !bb || !boxTampil(items, ba) || !boxTampil(items, bb)) return;
      const path = linkPath(items, L, link);
      if (!path) return;
      const hot = ir.hoveredLinkId === link.id;
      ctx.globalAlpha = terangBox(link.aBoxId) || terangBox(link.bBoxId) ? 1 : 0.14;
      ctx.strokeStyle = hot ? '#E6B800' : link.color;
      ctx.lineWidth = hot ? CORE_W + 1.5 : CORE_W;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
      ctx.stroke();

      [path[0], path[path.length - 1]].forEach((p) => {
        ctx.fillStyle = hot ? '#E6B800' : link.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, CORE_W / 2 + 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      });

      if (link.nama) {
        const mx = (path[1].x + path[2].x) / 2;
        const my = path[1].y;
        ctx.font = '600 9.5px Archivo, system-ui, sans-serif';
        ctx.textAlign = 'center';
        const tw = ctx.measureText(link.nama).width + 12;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = link.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(mx - tw / 2, my - 8.5, tw, 17, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#141C27';
        ctx.fillText(link.nama, mx, my + 3.2);
      }
      ctx.globalAlpha = 1;
    });

    // 7. Splice connectors
    items.connectors.forEach((conn) => {
      const cable = items.cables.find((c) => c.id === conn.cableId);
      if (!cable) return;
      const t = tubeOf(items, cable);
      if (t && t.sembunyi) return;
      if (!coreTampil(items, cable)) return;
      const bx = items.boxes.find((b) => b.id === conn.boxId);
      if (bx && !boxTampil(items, bx)) return;
      const path = connPath(items, L, conn);
      if (!path) return;
      const end = path[path.length - 1];
      const hot = ir.hoveredConnId === conn.id;
      ctx.globalAlpha = terangCore(conn.cableId) && terangBox(conn.boxId) ? 1 : 0.14;

      ctx.strokeStyle = hot ? '#E6B800' : conn.color;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = hot ? CORE_W + 1.5 : CORE_W;
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
      ctx.stroke();

      ctx.fillStyle = hot ? '#E6B800' : conn.color;
      ctx.beginPath();
      ctx.arc(end.x, end.y, CORE_W / 2 + 1, 0, Math.PI * 2);
      ctx.fill();

      if (hot) {
        const p = path[0];
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0B1017';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(p.x - 3.5, p.y - 3.5);
        ctx.lineTo(p.x + 3.5, p.y + 3.5);
        ctx.moveTo(p.x + 3.5, p.y - 3.5);
        ctx.lineTo(p.x - 3.5, p.y + 3.5);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });

    // 8. ODP boxes
    items.boxes.forEach((box) => {
      if (!boxTampil(items, box)) return;
      const dy = dayaODP(items, box);
      const dragging = ir.dragBox?.id === box.id;
      const bx = dragging ? ir.dragBox!.curX : box.x;
      const r = 10;
      const siblings = boxFeeder(items, box.feederId);
      const idx = siblings.indexOf(box);

      ctx.globalAlpha = terangBox(box.id) ? 1 : 0.22;
      if (dragging) {
        ctx.globalAlpha = 0.94;
        ctx.shadowColor = 'rgba(47, 107, 224, 0.35)';
        ctx.shadowBlur = 18;
      }

      // Box body
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(bx, box.y, box.w, box.h, r);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Header
      ctx.fillStyle = ir.hoverBoxHeader === box.id ? '#2F6BE0' : '#1C2735';
      ctx.beginPath();
      ctx.roundRect(bx, box.y, box.w, HEADER_H, [r, r, 0, 0]);
      ctx.fill();

      if (ring) {
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 11px "Archivo Narrow", system-ui, sans-serif';
        ctx.textAlign = 'center';
        const nm = box.nama || `ODP-${idx + 1}`;
        ctx.fillText(nm.length > 14 ? `${nm.slice(0, 13)}…` : nm, bx + box.w / 2, box.y + 22);
        const pk = items.connectors.filter(
          (c) => c.boxId === box.id && c.portType === 'out'
        ).length;
        ctx.fillStyle = '#1C2735';
        ctx.font = '700 13px "JetBrains Mono", monospace';
        ctx.fillText(rantaiTeks(box), bx + box.w / 2, box.y + HEADER_H + 26);
        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#5A6E86';
        ctx.fillText(`${pk}/${box.numOutputs} port`, bx + box.w / 2, box.y + HEADER_H + 45);
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 13.5px "Archivo Narrow", system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(box.nama || `ODP-${idx + 1}`, bx + 14, box.y + 22.5);
        ctx.font = '600 10.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#CBD5E1';
        ctx.fillText(`${rantaiTeks(box)} ▾`, bx + box.w - 12, box.y + 22);

        // Subtle distance marker inside box
        if (box.jarak > 0) {
          ctx.font = '500 9.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          ctx.fillStyle = '#6E839B';
          ctx.fillText(`${Math.round(box.jarak)} m`, bx + 14, box.y + HEADER_H + 18);
        }
      }

      // Outer border
      ctx.strokeStyle =
        fokusBox === box.id ? '#E8862B' : dragging ? '#2F6BE0' : '#26364A';
      ctx.lineWidth = fokusBox === box.id || dragging ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, box.y, box.w, box.h, r);
      ctx.stroke();

      // Ports (offset relative to current bx during drag)
      const dxDrag = bx - box.x;
      const inP = getPortPos(items, box, 'in');
      const ukIn = ring ? 11 : PORT_SIZE;
      const idxMasuk = tahapDari(box).findIndex((x) => x.dari === -1);
      const wIn = idxMasuk >= 0 ? warnaPort(box, idxMasuk) : WARNA_LAIN;
      ctx.fillStyle = wIn.isi;
      ctx.fillRect(inP.x + dxDrag - ukIn / 2, inP.y - ukIn / 2, ukIn, ukIn);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(inP.x + dxDrag - ukIn / 6, inP.y - ukIn / 6, ukIn / 3, ukIn / 3);
      ctx.strokeStyle = portTaken(items, box.id, 'in', 0) ? '#1FA37A' : wIn.tepi;
      ctx.lineWidth = portTaken(items, box.id, 'in', 0) ? 2.4 : 1.3;
      ctx.strokeRect(inP.x + dxDrag - ukIn / 2, inP.y - ukIn / 2, ukIn, ukIn);

      if (!ring) {
        ctx.font = '600 8px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#5A6E86';
        ctx.fillText('IN', inP.x + dxDrag, box.y + box.h - 14);
      }

      const tt = tataPort(box);
      const ps = ring ? 11 : Math.max(6, Math.min(PORT_SIZE, tt.pitchN - 5));
      const bebas = portBebas(box);
      const nPort = ring ? 1 : box.numOutputs;

      if (!ring) {
        const kiri = bx + box.w - 20 - tt.lebar;
        tt.grup.forEach((gr) => {
          if (!gr.ring) return;
          const wr = warnaPort(box, gr.tahap);
          const gbx = kiri + gr.x0 - PAD_RINGKAS;
          const gbw = gr.x1 - gr.x0 + PAD_RINGKAS * 2;
          const gby = box.y + box.h - 11;
          ctx.fillStyle = wr.isi;
          ctx.beginPath();
          ctx.roundRect(gbx, gby, gbw, 22, 4);
          ctx.fill();
          ctx.strokeStyle = wr.tepi;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.font = '700 8.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = wr.tepi;
          const pd = dy.ok ? dy.port.find((p) => p.tahap === gr.tahap) : null;
          const lbl =
            pd && pd.daya !== null ? `${fmtDb(pd.daya)} x${gr.n}` : `1:${gr.r} x${gr.n}`;
          ctx.fillText(lbl, gbx + gbw / 2, gby - 4);
        });
      }

      for (let i = 0; i < nPort; i++) {
        const oP = getPortPos(items, box, 'out', i);
        const px = oP.x + dxDrag;
        const ringGrup = !ring && bebas[i] && tahapRingkas(box, bebas[i].tahap);
        const wr = bebas[i] ? warnaPort(box, bebas[i].tahap) : WARNA_LAIN;

        if (ringGrup) {
          const gr = tt.grup.find((g) => g.tahap === bebas[i].tahap);
          const jarak = gr ? LEBAR_BLOK / gr.n : 0;
          if (jarak >= 4) {
            ctx.strokeStyle = 'rgba(255,255,255,0.5)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(px + jarak / 2, oP.y - 8);
            ctx.lineTo(px + jarak / 2, oP.y + 8);
            ctx.stroke();
          }
          if (portTaken(items, box.id, 'out', i)) {
            ctx.fillStyle = '#0d3d2a';
            ctx.beginPath();
            ctx.arc(px, oP.y, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
          continue;
        }

        ctx.fillStyle = wr.isi;
        ctx.fillRect(px - ps / 2, oP.y - ps / 2, ps, ps);
        ctx.strokeStyle = portTaken(items, box.id, 'out', i) ? '#1FA37A' : wr.tepi;
        ctx.lineWidth = portTaken(items, box.id, 'out', i) ? 2.2 : 1.2;
        ctx.strokeRect(px - ps / 2, oP.y - ps / 2, ps, ps);

        if (dy.ok && dy.port[i] && dy.port[i].daya !== null && ps >= 12 && !ring) {
          ctx.save();
          ctx.translate(px, box.y + box.h - 14);
          ctx.rotate(-Math.PI / 2);
          ctx.font = '700 8px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          const mt = mutuDaya(items, dy.port[i].daya!);
          ctx.fillStyle =
            mt.tone === 'hijau' ? '#0E6B4E' : mt.tone === 'jingga' ? '#9C5511' : '#8F202F';
          ctx.fillText(fmtDb(dy.port[i].daya!), 0, 2.5);
          ctx.restore();
        }
      }

      // Optical power badges above ODP box
      if (dy.ok) {
        const kel: { tahap: number; r: number | null; daya: number }[] = [];
        dy.port.forEach((p) => {
          if (p.daya === null) return;
          if (!kel.some((k) => k.tahap === p.tahap)) {
            kel.push({ tahap: p.tahap, r: p.r, daya: p.daya });
          }
        });
        ctx.textAlign = 'center';
        if (kel.length <= 1) {
          const val = kel.length ? kel[0].daya : dy.dayaKeluar;
          const m = mutuDaya(items, val);
          const txt = `${fmtDb(val)} dBm`;
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          const tw = ctx.measureText(txt).width + 14;
          ctx.fillStyle = m.warnaHex;
          ctx.beginPath();
          ctx.roundRect(bx + box.w / 2 - tw / 2, box.y - 22, tw, 17, 4);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.fillText(txt, bx + box.w / 2, box.y - 10);
        } else {
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          const pieces = kel.map((k) => ({
            k,
            txt: `S${k.tahap + 1} 1:${k.r} ${fmtDb(k.daya)}`,
            w: 0,
          }));
          pieces.forEach((o) => {
            o.w = ctx.measureText(o.txt).width + 12;
          });
          const gap = 4;
          const totalW = pieces.reduce((a, o) => a + o.w, 0) + gap * (pieces.length - 1);
          let px = bx + box.w / 2 - totalW / 2;
          pieces.forEach((o) => {
            const m = mutuDaya(items, o.k.daya);
            ctx.fillStyle = m.warnaHex;
            ctx.beginPath();
            ctx.roundRect(px, box.y - 22, o.w, 17, 4);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.fillText(o.txt, px + o.w / 2, box.y - 10);
            px += o.w + gap;
          });
        }
      }

      if (fokusBox === box.id) {
        ctx.font = '700 10px Archivo, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#C04A00';
        ctx.fillText('FOKUS AKTIF', bx + box.w / 2, box.y - 28);
      }

      ctx.globalAlpha = 1;
      ctx.textAlign = 'left';
    });

    // 8b. Feeder band labels with crisp opaque backing pill so splice lines never obscure text
    L.pita.forEach((p) => {
      if (p.feeder.lipat || !feederLolos(items, p.feeder)) return;
      const xm = Math.max(MARGIN_KIRI, xMulaiFeeder(items, p.feeder));
      const visibleTubes = tubeFeeder(items, p.feeder.id).filter((t) => !t.sembunyi);
      const firstTubeFolded = visibleTubes.length > 0 && visibleTubes[0].lipat;
      const label = p.feeder.nama.toUpperCase();
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      const tw = ctx.measureText(label).width + 12;
      const lx = xm - 10;
      const ly = firstTubeFolded ? p.atas - 45 : p.atas - 27;
      ctx.fillStyle = 'rgba(244, 247, 246, 0.96)';
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(lx, ly, tw, 17, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1C2735';
      ctx.fillText(label, lx + 6, ly + 11.5);
    });

    // 8c. Join box node & label pill placed clear of ODP boxes, splice corridors, and sibling JB pills
    const placedJbRects: Array<{ x: number; y: number; w: number; h: number }> = [];
    L.pita.forEach((p) => {
      const f = p.feeder;
      if (f.indukId === null || f.indukId === undefined) return;
      const induk = feederById(items, f.indukId);
      if (!induk || !feederLolos(items, f)) return;
      const pi = L.pita.find((q) => q.feeder.id === induk.id);
      const x = xMulaiFeeder(items, f);
      if (x === -WORLD_INFINITY) return;

      const yAtas = pi ? pi.bawah + 8 : p.atas - 48;
      const yBawah = p.atas - 8;
      const visibleTubes = tubeFeeder(items, f.id).filter((t) => !t.sembunyi);
      const firstTubeFolded = visibleTubes.length > 0 && visibleTubes[0].lipat;
      // Anchor every JB node right above its own branch feeder header so nested branches never collide mid-canvas.
      const yTarget = firstTubeFolded ? p.atas - 58 : p.atas - 50;
      let yNode = Math.max(yAtas + 14, Math.min(yBawah - 30, yTarget));

      const nAnak = items.cables.filter((c) =>
        tubeFeeder(items, f.id).some((t) => t.id === c.tubeId)
      ).length;
      const nInduk = items.cables.filter((c) =>
        tubeFeeder(items, induk.id).some((t) => t.id === c.tubeId)
      ).length;
      const txt = `JB ${f.nama}  ·  ${nInduk}→${nAnak} core  ·  ${Math.round(
        f.joinJarak || 0
      ).toLocaleString('id-ID')} m`;
      ctx.font = '600 10px Archivo, system-ui, sans-serif';
      ctx.textAlign = 'left';
      const tw = ctx.measureText(txt).width + 16;
      const placeLeft = x - tw - 12 >= 20;
      const bx = placeLeft ? x - tw - 12 : x + 12;
      let by = yNode - 10;

      for (let attempt = 0; attempt < 8; attempt++) {
        const hit = placedJbRects.some(
          (r) =>
            bx < r.x + r.w + 6 &&
            bx + tw + 6 > r.x &&
            by < r.y + r.h + 4 &&
            by + 20 + 4 > r.y
        );
        if (!hit) break;
        by -= 24;
        yNode -= 24;
      }
      placedJbRects.push({ x: bx, y: by, w: tw, h: 20 });

      ctx.fillStyle = f.warna;
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 20, 5);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText(txt, bx + 8, by + 13.5);

      ctx.fillStyle = '#fff';
      ctx.strokeStyle = f.warna;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(x - 7, yNode - 7, 14, 14, 3);
      ctx.fill();
      ctx.stroke();
    });

    // 9. Drop slot marker during drag (fixed: scoped to sibling ODPs in same feeder!)
    if (ir.dragBox && ir.dragBox.moved) {
      const db = ir.dragBox;
      const draggedBox = items.boxes.find((b) => b.id === db.id);
      if (draggedBox) {
        const others = boxFeeder(items, db.feederId).filter((b) => b.id !== db.id);
        const t = db.targetIdx;
        let mx: number;
        if (others.length === 0) {
          mx = MARGIN_KIRI;
        } else if (t === 0) {
          mx = centerOf(others[0]) - gapTampilAntar(items, draggedBox, others[0]) / 2;
        } else if (t >= others.length) {
          mx =
            centerOf(others[others.length - 1]) +
            (ODP_SPACING / 2);
        } else {
          mx = (centerOf(others[t - 1]) + centerOf(others[t])) / 2;
        }
        ctx.strokeStyle = '#2F6BE0';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 5]);
        ctx.beginPath();
        ctx.moveTo(mx, draggedBox.y - 36);
        ctx.lineTo(mx, draggedBox.y + BOX_H + 26);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#2F6BE0';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`→ ODP-${t + 1}`, mx, draggedBox.y - 42);
      }
    }

    // 10. Active drag splice preview line
    if (ir.isDraggingSplice && ir.dragStart) {
      const wm = toWorld(ir.lastMouse.x, ir.lastMouse.y);
      ctx.beginPath();
      ctx.strokeStyle = '#2F6BE0';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.moveTo(ir.dragStart.x, ir.dragStart.y);
      ctx.lineTo(wm.x, wm.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 10b. Ghost ODP preview in box placement mode (double-click to place)
    if (
      mode === 'box' &&
      ir.cursorWorld &&
      !ir.isPanning &&
      !ir.dragBox &&
      ir.hoverBoxHeader === null &&
      ir.hoverBoxBody === null
    ) {
      const gw = 224;
      const gh = BOX_H;
      const gx = ir.cursorWorld.x - gw / 2;
      const gy = ir.cursorWorld.y - gh / 2;
      ctx.save();
      ctx.fillStyle = 'rgba(47, 107, 224, 0.08)';
      ctx.strokeStyle = 'rgba(47, 107, 224, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.roundRect(gx, gy, gw, gh, 10);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#1B4693';
      ctx.font = '600 11px Archivo, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Klik 2× untuk pasang ODP', ir.cursorWorld.x, ir.cursorWorld.y + 4);
      ctx.restore();
    }

    ctx.restore();

    // 11. Overview Minimap Strip
    if (petaAktif(items)) {
      const k = getPetaBox();
      const r = getPetaRange(items);
      const lebar = k.x2 - k.x1;
      const rentang = r.b - r.a;
      const toScreenX = (wx: number) => k.x1 + ((wx - r.a) / rentang) * lebar;

      ctx.save();
      ctx.fillStyle = 'rgba(20, 28, 39, 0.94)';
      ctx.beginPath();
      ctx.roundRect(k.x1, k.y1, lebar, k.y2 - k.y1, 8);
      ctx.fill();
      ctx.strokeStyle = '#26364A';
      ctx.lineWidth = 1;
      ctx.stroke();

      const ys = (k.y1 + k.y2) / 2 + 2;
      ctx.strokeStyle = '#33475F';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(k.x1 + 12, ys);
      ctx.lineTo(k.x2 - 12, ys);
      ctx.stroke();

      const vw1 = toScreenX(-offsetX / scale);
      const vw2 = toScreenX((size.w - offsetX) / scale);
      const bx1 = Math.max(k.x1 + 2, vw1);
      const bx2 = Math.min(k.x2 - 2, vw2);
      if (bx2 > bx1) {
        ctx.fillStyle = 'rgba(47, 107, 224, 0.22)';
        ctx.strokeStyle = '#2F6BE0';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(bx1, k.y1 + 4, bx2 - bx1, k.y2 - k.y1 - 8, 4);
        ctx.fill();
        ctx.stroke();
      }

      const visibleBoxes = items.boxes.filter((b) => boxTampil(items, b));
      visibleBoxes.forEach((b, i) => {
        const x = toScreenX(b.x + b.w / 2);
        const spliced = items.connectors.some((c) => c.boxId === b.id);
        const focused = fokusBox === b.id;
        ctx.fillStyle = focused ? '#E8862B' : spliced ? '#1FA37A' : '#6E839B';
        ctx.beginPath();
        ctx.arc(x, ys, focused ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
        if (lebar / Math.max(1, visibleBoxes.length) > 32) {
          ctx.fillStyle = '#8EA3BB';
          ctx.font = '500 8.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(String(i + 1), x, k.y1 + 12);
        }
      });

      const totalM =
        items.feederAktif === null
          ? totalNetworkMeters(items)
          : visibleBoxes.reduce((a, b) => a + (b.jarak || 0), 0) +
            (feederById(items, items.feederAktif)?.indukId !== null
              ? feederById(items, items.feederAktif)?.joinJarak || 0
              : 0);
      ctx.fillStyle = '#8EA3BB';
      ctx.font = '500 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(
        `${visibleBoxes.length} ODP · ${Math.round(totalM).toLocaleString('id-ID')} m · skala ${items.skalaJarak}`,
        k.x1 + 12,
        k.y2 - 5
      );
      ctx.restore();
    }
  });

  const isEmpty = items.cables.length === 0 && items.boxes.length === 0;

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden drafting-paper">
      <canvas
        ref={canvasRef}
        data-testid="splice-canvas"
        data-mode={mode}
        data-odp-count={items.boxes.length}
        data-feeder-count={items.feeders.length}
        data-splice-count={items.connectors.length}
        data-zoom={Math.round(view.scale * 100)}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => {
          interactionRef.current.cursorWorld = null;
          interactionRef.current.isPanning = false;
          interactionRef.current.seretPeta = false;
          if (interactionRef.current.dragBox) {
            interactionRef.current.dragBox = null;
          }
          if (interactionRef.current.isDraggingSplice) {
            interactionRef.current.isDraggingSplice = false;
            interactionRef.current.dragStart = null;
          }
          scheduleDraw();
        }}
        onDoubleClick={handleDoubleClick}
        onWheel={handleWheel}
        onContextMenu={(e) => e.preventDefault()}
        className="block h-full w-full select-none"
      />

      {!isEmpty && mode !== 'select' && !(mode === 'cable' && items.cables.length > 0) && (
        <div className="pointer-events-none absolute left-1/2 top-3 z-10 max-w-[calc(100%-320px)] -translate-x-1/2 truncate rounded-md border border-biru/40 bg-panel/95 px-2.5 py-1.5 text-[11px] font-medium text-txt shadow-sm">
          {mode === 'box'
            ? 'Mode Tambah ODP · Klik 2× di area kosong untuk memasang · Esc untuk batal'
            : mode === 'connect'
              ? 'Mode Splicing · Seret dari core ke port ODP atau antar-port · Esc untuk batal'
              : 'Mode Feeder · Klik di kanvas untuk memasang feeder pertama · Esc untuk batal'}
        </div>
      )}

      {isEmpty && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
          <div className="max-w-sm rounded-lg border border-line2/30 bg-white/95 p-6 text-center text-[#1C2735] shadow-sm">
            <h2 className="font-display text-xl font-bold text-[#0B1017]">
              Lembar kerja siap digunakan
            </h2>
            <p className="mt-2 text-[12.5px] leading-relaxed text-[#4A5B6F]">
              Pilih alat <span className="font-semibold text-[#2F6BE0]">01 Feeder</span> lalu klik
              di kanvas untuk memasang kabel utama pertama, kemudian pilih{' '}
              <span className="font-semibold text-[#1C2735]">02 Splitter</span> (klik 2× untuk
              memasang ODP) dan sambungkan dengan{' '}
              <span className="font-semibold text-[#1C2735]">03 Splicing</span>.
            </p>
          </div>
        </div>
      )}

      {/* Floating zoom & fit controls */}
      <div className="absolute right-3 top-3 flex items-center gap-1 rounded-lg border border-line bg-panel/95 p-1 shadow-sm">
        <button
          type="button"
          onClick={() => adjustZoom(0.85)}
          aria-label="Perkecil zoom"
          title="Perkecil zoom"
          className="grid h-7 w-7 place-items-center rounded-md text-muted transition-colors hover:bg-raise hover:text-txt"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="min-w-[44px] text-center font-mono text-[10.5px] tabular-nums text-txt">
          {Math.round(view.scale * 100)}%
        </span>
        <button
          type="button"
          onClick={() => adjustZoom(1.18)}
          aria-label="Perbesar zoom"
          title="Perbesar zoom"
          className="grid h-7 w-7 place-items-center rounded-md text-muted transition-colors hover:bg-raise hover:text-txt"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <div className="mx-0.5 h-4 w-px bg-line" />
        <button
          type="button"
          onClick={onFitAll}
          aria-label="Muat seluruh jalur"
          title="Muat seluruh jalur"
          className="grid h-7 w-7 place-items-center rounded-md text-muted transition-colors hover:bg-raise hover:text-txt"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
