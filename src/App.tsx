import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard,
  GitBranch,
  MapPin,
  Server,
  Layers,
  PanelLeft,
  ChevronLeft,
  ChevronRight,
  Undo2,
  Redo2,
  Save,
  FolderOpen,
  Zap,
  Sparkles,
  Trash2,
  MousePointer2,
} from 'lucide-react';
import {
  AppView,
  BoxDisplay,
  CORE_COLORS,
  DistanceScale,
  FEEDER_WARNA,
  FtthItems,
  IdCounters,
  JUMPER_COLORS,
  JumperLink,
  OdpBox,
  OpticalConfig,
  ProjectPayload,
  SavedProjectMeta,
  SpliceConnector,
  TUBE_NAMA,
  TUBE_WARNA,
  ToastMessage,
  ToolMode,
  ViewState,
} from './types/ftth';
import {
  BOX_H,
  ODP_SPACING,
  RASIO_BAWAAN,
  anakFeeder,
  boxFeeder,
  boxTampil,
  boxWidthInitial,
  centerOf,
  cloneItems,
  coreMilikBox,
  feederById,
  findDuplicateCoreIds,
  getPortPos,
  hitungLayout,
  minGapBetween,
  noODP,
  normalizePayload,
  portBebas,
  portTaken,
  relayoutItems,
  resolveCut,
  segarkanBox,
  tahapDari,
  tubeFeeder,
  usedParentCoresByOtherBranches,
  xDokAkhir,
  MARGIN_KIRI,
} from './core/ftthLogic';
import { createEmptyState } from './core/seedData';
import {
  JsonFileHandle,
  createDemoSavedProject,
  deleteServerProject,
  ensureInitialProject,
  fetchServerProject,
  fetchServerProjects,
  openJsonFileWithHandle,
  sanitizeJsonFilename,
  saveJsonFile,
  saveServerProject,
  setActiveProjectId,
  setServerActiveProject,
  triggerDownload,
} from './core/storage';
import { SpliceCanvas } from './components/SpliceCanvas';
import { TopologyOverview } from './components/TopologyOverview';
import { SidePanel } from './components/SidePanel';
import { DashboardView } from './components/DashboardView';
import { MapView } from './components/MapView';
import { OltView } from './components/OltView';
import { OtbView } from './components/OtbView';
import { SplitterPopup } from './components/SplitterPopup';
import {
  AppDialog,
  ClosureModal,
  CreateJoinBoxModal,
  DialogRequest,
  JoinBoxModal,
  OdpInfoModal,
  PowerBudgetModal,
  ProjectsModal,
  ToastContainer,
} from './components/Modals';

interface Snapshot {
  items: FtthItems;
  counters: IdCounters;
}

export default function App() {
  const initialProject = useMemo(() => ensureInitialProject(), []);

  const [activeView, setActiveView] = useState<AppView>('desain');
  const [mode, setMode] = useState<ToolMode>('select');
  const [coreCount, setCoreCount] = useState(4);
  const [jumperColor, setJumperColor] = useState(JUMPER_COLORS[0].value);
  const [sideOpen, setSideOpen] = useState(
    () => typeof window === 'undefined' || window.innerWidth >= 768
  );

  const [items, setItems] = useState<FtthItems>(() => cloneItems(initialProject.data.items));
  const [counters, setCounters] = useState<IdCounters>(() => ({ ...initialProject.data.urut }));
  const [view, setView] = useState<ViewState>(() => ({ ...initialProject.data.tampilan }));

  const [projectId, setProjectId] = useState<string | null>(initialProject.id);
  const [projectName, setProjectName] = useState<string | null>(initialProject.nama);
  const [savedProjects, setSavedProjects] = useState<SavedProjectMeta[]>([]);
  const [serverReady, setServerReady] = useState(false);
  const [serverDataDir, setServerDataDir] = useState('data/projects');
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const fileHandleRef = useRef<JsonFileHandle | null>(null);

  const [history, setHistory] = useState<Snapshot[]>(() => [
    { items: cloneItems(initialProject.data.items), counters: { ...initialProject.data.urut } },
  ]);
  const [historyIdx, setHistoryIdx] = useState(0);

  const [fokusCore, setFokusCore] = useState<number | null>(null);
  const [fokusBox, setFokusBox] = useState<number | null>(null);

  const [splitterMenu, setSplitterMenu] = useState<{
    boxId: number;
    x: number;
    y: number;
  } | null>(null);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [powerOpen, setPowerOpen] = useState(false);
  const [infoBoxId, setInfoBoxId] = useState<number | null>(null);
  const [joinBoxFeederId, setJoinBoxFeederId] = useState<number | null>(null);
  const [createJoinParentId, setCreateJoinParentId] = useState<number | null>(null);
  const [closureBoxId, setClosureBoxId] = useState<number | null>(null);
  const [dialog, setDialog] = useState<DialogRequest | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toastSeq = useRef(0);
  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = ++toastSeq.current;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const fokusBoxCores = useMemo(
    () => (fokusBox !== null ? coreMilikBox(items, fokusBox) : new Set<number>()),
    [items, fokusBox]
  );

  // Ref for latest state in callbacks
  const stateRef = useRef({ items, counters, view, projectId, projectName, history, historyIdx });
  stateRef.current = { items, counters, view, projectId, projectName, history, historyIdx };

  const commit = useCallback(
    (mutator: (draft: FtthItems, c: IdCounters) => void, skipRelayout = false) => {
      const nextItems = cloneItems(stateRef.current.items);
      const nextCounters = { ...stateRef.current.counters };
      mutator(nextItems, nextCounters);
      if (!skipRelayout) relayoutItems(nextItems);

      setItems(nextItems);
      setCounters(nextCounters);
      setDirty(true);

      const hIdx = stateRef.current.historyIdx + 1;
      const nextHist = stateRef.current.history.slice(0, hIdx);
      nextHist.push({ items: cloneItems(nextItems), counters: { ...nextCounters } });
      setHistory(nextHist.slice(-60));
      setHistoryIdx(Math.min(hIdx, 59));
    },
    []
  );

  const undo = useCallback(() => {
    const { history: h, historyIdx: idx } = stateRef.current;
    if (idx <= 0) return;
    const prev = h[idx - 1];
    setItems(cloneItems(prev.items));
    setCounters({ ...prev.counters });
    setHistoryIdx(idx - 1);
    setDirty(true);
  }, []);

  const redo = useCallback(() => {
    const { history: h, historyIdx: idx } = stateRef.current;
    if (idx >= h.length - 1) return;
    const next = h[idx + 1];
    setItems(cloneItems(next.items));
    setCounters({ ...next.counters });
    setHistoryIdx(idx + 1);
    setDirty(true);
  }, []);

  const buildPayload = useCallback((): ProjectPayload => {
    return {
      format: 4,
      items: cloneItems(stateRef.current.items),
      urut: { ...stateRef.current.counters },
      tampilan: { ...stateRef.current.view },
    };
  }, []);

  const refreshServerProjects = useCallback(async (showLoader = false) => {
    if (showLoader) setProjectsLoading(true);
    try {
      const resp = await fetchServerProjects();
      setServerReady(true);
      setServerDataDir(resp.dataDir || 'data/projects');
      setSavedProjects(resp.projects);
      return resp;
    } catch {
      setServerReady(false);
      return null;
    } finally {
      if (showLoader) setProjectsLoading(false);
    }
  }, []);

  const performSave = useCallback(
    (forcedName?: string, forceSaveAs = false) => {
      const name = forcedName ?? stateRef.current.projectName;
      if (!name) {
        setDialog({
          type: 'prompt',
          title: 'Simpan konfigurasi ke server',
          message: 'Masukkan nama proyek untuk disimpan sebagai file .json di server.',
          defaultValue: `Jalur_${new Date().toISOString().slice(0, 10)}`,
          confirmLabel: 'Simpan ke Server',
          onConfirm: (val) => {
            const trimmed = (val || '').trim();
            if (!trimmed) return;
            performSave(trimmed, forceSaveAs);
          },
        });
        return;
      }
      const payload = buildPayload();
      const targetId = forceSaveAs ? null : stateRef.current.projectId;
      setSaving(true);
      void saveServerProject(targetId, name, payload)
        .then((saved) => {
          setServerReady(true);
          setProjectId(saved.id);
          setProjectName(saved.nama);
          setActiveProjectId(saved.id);
          setDirty(false);
          setSavedProjects((prev) => {
            const meta: SavedProjectMeta = {
              id: saved.id,
              nama: saved.nama,
              ringkas: saved.ringkas,
              diubah: saved.diubah,
              ukuran: saved.ukuran,
              file: saved.file,
            };
            const rest = prev.filter((p) => p.id !== saved.id);
            return [meta, ...rest];
          });
          const labelFile = saved.file || sanitizeJsonFilename(saved.nama);
          notify(`Tersimpan di server: "${labelFile}".`, 'ok');
        })
        .catch((err) => {
          setServerReady(false);
          notify(
            `Gagal menyimpan ke server (${(err as Error).message}). Mengunduh cadangan lokal...`,
            'warn'
          );
          const jsonText = JSON.stringify(payload, null, 2);
          void saveJsonFile(name, jsonText, fileHandleRef.current).then((res) => {
            if (res.mode === 'cancelled') return;
            fileHandleRef.current = res.handle;
            setProjectName(res.savedName || name);
            setDirty(false);
          });
        })
        .finally(() => {
          setSaving(false);
        });
    },
    [buildPayload, notify]
  );

  // Sync initial project state from server on first mount.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const resp = await fetchServerProjects();
        if (cancelled) return;
        setServerReady(true);
        setServerDataDir(resp.dataDir || 'data/projects');
        if (!resp.initialized && resp.projects.length === 0) {
          const demo = createDemoSavedProject();
          const saved = await saveServerProject(demo.id, demo.nama, demo.data);
          if (cancelled) return;
          setSavedProjects([
            {
              id: saved.id,
              nama: saved.nama,
              ringkas: saved.ringkas,
              diubah: saved.diubah,
              ukuran: saved.ukuran,
              file: saved.file,
            },
          ]);
          setProjectId(saved.id);
          setProjectName(saved.nama);
          setDirty(false);
          return;
        }
        setSavedProjects(resp.projects);
        const targetId = resp.activeId || resp.projects[0]?.id || null;
        if (targetId) {
          const full = await fetchServerProject(targetId);
          if (cancelled) return;
          const norm = normalizePayload(full.data);
          setItems(norm.items);
          setCounters(norm.counters);
          setView(norm.view);
          setProjectId(full.id);
          setProjectName(full.nama);
          setHistory([{ items: cloneItems(norm.items), counters: { ...norm.counters } }]);
          setHistoryIdx(0);
          setDirty(false);
        }
      } catch {
        if (!cancelled) setServerReady(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Warn before leaving page if there are unsaved JSON edits
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        performSave();
        return;
      }
      if (inInput) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }
      if (e.key === 'Escape') {
        setSplitterMenu(null);
        setProjectsOpen(false);
        setPowerOpen(false);
        setInfoBoxId(null);
        setJoinBoxFeederId(null);
        setClosureBoxId(null);
        setDialog(null);
        setMode('select');
        if (fokusCore !== null || fokusBox !== null) {
          setFokusCore(null);
          setFokusBox(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [performSave, undo, redo, fokusCore, fokusBox]);

  // Fit all visible elements into canvas viewport
  const fitAll = useCallback(() => {
    const canvasEl = document.querySelector('[data-testid="splice-canvas"]') as HTMLElement | null;
    const cw = canvasEl?.clientWidth || 1000;
    const ch = canvasEl?.clientHeight || 620;
    const it = stateRef.current.items;
    if (!it.boxes.length && !it.cables.length) return;

    const a = MARGIN_KIRI - 40;
    const b = xDokAkhir(it) + 40;
    const L = hitungLayout(it);
    const ys = Object.values(L.map).filter((v): v is number => v !== null && v !== undefined);
    const pitaTops = L.pita.map((p) => p.atas - 60);
    const pitaBottoms = L.pita.map((p) => p.bawah + 40);
    const boxTops = it.boxes.filter((bx) => boxTampil(it, bx)).map((bx) => bx.y - 44);
    const boxBottoms = it.boxes.filter((bx) => boxTampil(it, bx)).map((bx) => bx.y + bx.h + 40);
    const topCandidates = [...boxTops, ...pitaTops];
    const bottomCandidates = [...ys.map((v) => v + 44), ...pitaBottoms, ...boxBottoms];
    const top = topCandidates.length ? Math.min(...topCandidates) : it.baseY - 40;
    const bottom = bottomCandidates.length ? Math.max(...bottomCandidates) : it.baseY + BOX_H + 80;
    const s = Math.max(
      0.08,
      Math.min((cw - 64) / Math.max(200, b - a), (ch - 104) / Math.max(160, bottom - top), 1.4)
    );
    setView({
      scale: s,
      offsetX: 28 - a * s,
      offsetY: 36 - top * s,
    });
  }, []);

  const stepOdp = (dir: -1 | 1) => {
    const visible = items.boxes.filter((b) => boxTampil(items, b));
    if (!visible.length) return;
    const canvasEl = document.querySelector('[data-testid="splice-canvas"]') as HTMLElement | null;
    const cw = canvasEl?.clientWidth || 1000;
    const ch = canvasEl?.clientHeight || 620;
    const midWorld = (-view.offsetX + cw / 2) / view.scale;
    let idx =
      dir > 0
        ? visible.findIndex((b) => centerOf(b) > midWorld + 10)
        : visible.map((b, i) => ({ b, i })).filter((x) => centerOf(x.b) < midWorld - 10).pop()?.i ?? -1;
    if (idx < 0) idx = dir > 0 ? visible.length - 1 : 0;
    const target = visible[idx];
    setView({
      ...view,
      offsetX: cw / 2 - centerOf(target) * view.scale,
      offsetY: ch / 3 - target.y * view.scale,
    });
  };

  const openFeederDetail = useCallback(
    (fid: number) => {
      commit((d) => {
        const f = d.feeders.find((x) => x.id === fid);
        if (f) {
          f.lipat = false;
          f.sembunyi = false;
        }
        d.feederAktif = fid;
      });
      requestAnimationFrame(() => fitAll());
    },
    [commit, fitAll]
  );

  const jumpToOdp = (boxId: number) => {
    setActiveView('desain');
    setFokusCore(null);
    setFokusBox(boxId);
    const b = items.boxes.find((x) => x.id === boxId);
    if (!b) return;
    const needOpenFeeder = items.feederAktif !== b.feederId;
    if (needOpenFeeder) {
      commit((d) => {
        const f = d.feeders.find((x) => x.id === b.feederId);
        if (f) {
          f.lipat = false;
          f.sembunyi = false;
        }
        d.feederAktif = b.feederId;
      });
    }
    requestAnimationFrame(() => {
      const canvasEl = document.querySelector('[data-testid="splice-canvas"]') as HTMLElement | null;
      const cw = canvasEl?.clientWidth || 1000;
      const ch = canvasEl?.clientHeight || 620;
      setView((v) => ({
        ...v,
        offsetX: cw / 2 - centerOf(b) * v.scale,
        offsetY: ch / 3 - b.y * v.scale,
      }));
    });
  };

  // Feeder / Tube mutations
  const addTubeHelper = (draft: FtthItems, c: IdCounters, nCores: number, feederId: number) => {
    const idx = tubeFeeder(draft, feederId).length;
    const t = {
      id: c.tube++,
      feederId,
      nama: `Tube ${idx + 1} (${TUBE_NAMA[idx % 6] || ''})`,
      warna: TUBE_WARNA[idx % 6],
      lipat: idx > 0,
      sembunyi: false,
    };
    draft.tubes.push(t);
    for (let i = 0; i < nCores; i++) {
      draft.cables.push({
        id: c.cable++,
        tubeId: t.id,
        color: CORE_COLORS[i % 12].hex,
        coreId: i + 1,
        nama: CORE_COLORS[i % 12].nama,
      });
    }
  };

  const handlePlaceFirstFeeder = (worldY: number) => {
    commit((draft, c) => {
      draft.baseCableY = Math.max(220, worldY);
      const f = {
        id: c.feeder++,
        nama: 'Feeder 1',
        warna: FEEDER_WARNA[0],
        lipat: false,
        sembunyi: false,
        indukId: null,
        joinJarak: 0,
        peta: [],
      };
      draft.feeders.push(f);
      addTubeHelper(draft, c, coreCount, f.id);
    });
    setMode('select');
    requestAnimationFrame(() => fitAll());
    notify(
      `Feeder 1 (${coreCount} core) dipasang. Pilih alat 02 Splitter lalu klik 2× di kanvas untuk menambah ODP.`,
      'ok'
    );
  };

  const handleAddFeeder = (nCores: number) => {
    setDialog({
      type: 'prompt',
      title: 'Feeder baru',
      message: 'Masukkan nama feeder (misalnya nama desa atau ruas tujuan).',
      defaultValue: `Feeder ${items.feeders.length + 1}`,
      confirmLabel: 'Tambah feeder',
      onConfirm: (val) => {
        const nama = (val || '').trim() || `Feeder ${items.feeders.length + 1}`;
        commit((draft, c) => {
          const f = {
            id: c.feeder++,
            nama,
            warna: FEEDER_WARNA[draft.feeders.length % FEEDER_WARNA.length],
            lipat: false,
            sembunyi: false,
            indukId: null,
            joinJarak: 0,
            peta: [],
          };
          draft.feeders.push(f);
          addTubeHelper(draft, c, nCores, f.id);
        });
        requestAnimationFrame(() => fitAll());
        notify(`Feeder "${nama}" ditambahkan (${nCores} core).`, 'ok');
      },
    });
  };

  const handleRenameFeeder = (feederId: number) => {
    const f = feederById(items, feederId);
    if (!f) return;
    setDialog({
      type: 'prompt',
      title: 'Ganti nama feeder',
      message: 'Masukkan nama baru untuk feeder ini.',
      defaultValue: f.nama,
      confirmLabel: 'Simpan',
      onConfirm: (val) => {
        const nama = (val || '').trim();
        if (!nama) return;
        commit((draft) => {
          const target = draft.feeders.find((x) => x.id === feederId);
          if (target) target.nama = nama;
        });
      },
    });
  };

  const handleDeleteFeeder = (feederId: number) => {
    const f = feederById(items, feederId);
    if (!f) return;
    const tubes = tubeFeeder(items, feederId);
    const cables = items.cables.filter((c) => tubes.some((t) => t.id === c.tubeId));
    const odps = boxFeeder(items, feederId);
    const children = anakFeeder(items, feederId);

    setDialog({
      type: 'confirm',
      title: `Hapus ${f.nama}?`,
      message: `Akan ikut terhapus: ${tubes.length} tube, ${cables.length} core, ${odps.length} ODP, beserta splicing dan jumper terkait.${
        children.length ? `\n${children.length} feeder cabang akan dilepas menjadi feeder utama.` : ''
      }`,
      danger: true,
      confirmLabel: 'Hapus feeder',
      onConfirm: () => {
        commit((draft) => {
          const tids = new Set(tubeFeeder(draft, feederId).map((t) => t.id));
          const cids = new Set(draft.cables.filter((c) => tids.has(c.tubeId)).map((c) => c.id));
          const bids = new Set(boxFeeder(draft, feederId).map((b) => b.id));
          draft.cables = draft.cables.filter((c) => !cids.has(c.id));
          draft.tubes = draft.tubes.filter((t) => t.feederId !== feederId);
          draft.connectors = draft.connectors.filter(
            (c) => !cids.has(c.cableId) && !bids.has(c.boxId)
          );
          draft.links = draft.links.filter(
            (l) => !bids.has(l.aBoxId) && !bids.has(l.bBoxId)
          );
          draft.boxes = draft.boxes.filter((b) => b.feederId !== feederId);
          draft.feeders = draft.feeders.filter((x) => x.id !== feederId);
          draft.feeders.forEach((a) => {
            if (a.indukId === feederId) {
              a.indukId = null;
              a.joinJarak = 0;
              a.peta = [];
            }
          });
          // Clean up dangling feeder/core references in OTB and OLT ports
          (draft.otbs || []).forEach((otb) => {
            otb.ports.forEach((p) => {
              if (p.feederId === feederId || (p.cableId !== null && cids.has(p.cableId))) {
                p.feederId = null;
                p.cableId = null;
              }
            });
          });
          (draft.olts || []).forEach((olt) => {
            olt.ports.forEach((p) => {
              if (p.feederId === feederId || (p.cableId !== null && cids.has(p.cableId))) {
                p.feederId = null;
                p.cableId = null;
              }
            });
          });
          if (draft.feederAktif === feederId) draft.feederAktif = null;
        });
        setFokusBox(null);
        notify(`Feeder "${f.nama}" dihapus.`, 'info');
      },
    });
  };

  const handleDeleteTube = (tubeId: number) => {
    const t = items.tubes.find((x) => x.id === tubeId);
    if (!t) return;
    setDialog({
      type: 'confirm',
      title: `Hapus ${t.nama}?`,
      message: 'Semua core dan splicing di dalam tube ini akan ikut terhapus.',
      danger: true,
      confirmLabel: 'Hapus tube',
      onConfirm: () => {
        commit((draft) => {
          const ids = new Set(draft.cables.filter((c) => c.tubeId === tubeId).map((c) => c.id));
          draft.cables = draft.cables.filter((c) => c.tubeId !== tubeId);
          draft.connectors = draft.connectors.filter((c) => !ids.has(c.cableId));
          draft.tubes = draft.tubes.filter((x) => x.id !== tubeId);
        });
        notify(`${t.nama} dihapus.`, 'info');
      },
    });
  };

  const handleAddBranch = (parentId: number) => {
    const parent = feederById(items, parentId);
    if (!parent) return;
    setCreateJoinParentId(parentId);
  };

  const handleCreateJoinBranch = (payload: {
    parentId: number;
    name: string;
    distance: number;
    coreCount: number;
    color: string;
    mappings: Array<{ childIdx: number; parentCoreId: number }>;
  }) => {
    const { parentId, name, distance, coreCount: branchCores, color, mappings } = payload;
    commit((draft, c) => {
      const f = {
        id: c.feeder++,
        nama: name,
        warna: color || FEEDER_WARNA[draft.feeders.length % FEEDER_WARNA.length],
        lipat: false,
        sembunyi: false,
        indukId: parentId,
        joinJarak: distance,
        peta: [] as { i: number; a: number }[],
      };
      draft.feeders.push(f);
      addTubeHelper(draft, c, branchCores, f.id);
      const childCores = draft.cables.filter((cb) =>
        tubeFeeder(draft, f.id).some((t) => t.id === cb.tubeId)
      );
      const usedBySiblings = usedParentCoresByOtherBranches(draft, parentId, f.id);
      const takenInThisBranch = new Set<number>();
      f.peta = mappings
        .map((m) => {
          if (!childCores[m.childIdx]) return null;
          if (usedBySiblings.has(m.parentCoreId) || takenInThisBranch.has(m.parentCoreId)) {
            return null;
          }
          takenInThisBranch.add(m.parentCoreId);
          return { i: m.parentCoreId, a: childCores[m.childIdx].id };
        })
        .filter((x): x is { i: number; a: number } => Boolean(x));
      draft.feederAktif = null;
    });
    setCreateJoinParentId(null);
    requestAnimationFrame(() => fitAll());
    notify(
      `Join box "${name}" (${branchCores} core) dibuat pada ${Math.round(distance).toLocaleString('id-ID')} m.`,
      'ok'
    );
  };

  const handleEditJoinDistance = (feederId: number) => {
    const f = feederById(items, feederId);
    if (!f) return;
    setDialog({
      type: 'prompt',
      title: 'Ubah jarak join box',
      message: `Jarak join box ${f.nama} dari awal feeder induk (meter).`,
      defaultValue: String(f.joinJarak || 0),
      inputType: 'number',
      confirmLabel: 'Simpan',
      onConfirm: (val) => {
        const d = Math.max(0, Number(val) || 0);
        commit((draft) => {
          const target = draft.feeders.find((x) => x.id === feederId);
          if (target) target.joinJarak = d;
        });
      },
    });
  };

  const handleDetachBranch = (feederId: number) => {
    const f = feederById(items, feederId);
    if (!f) return;
    setDialog({
      type: 'confirm',
      title: `Lepas ${f.nama}?`,
      message: 'Feeder ini akan menjadi kabel utama mandiri.',
      confirmLabel: 'Lepas cabang',
      onConfirm: () => {
        commit((draft) => {
          const target = draft.feeders.find((x) => x.id === feederId);
          if (target) {
            target.indukId = null;
            target.joinJarak = 0;
            target.peta = [];
          }
        });
      },
    });
  };

  // Box mutations
  const handleAddBoxAt = (worldX: number, worldY: number) => {
    commit((draft, c) => {
      if (!draft.feeders.length) {
        const f = {
          id: c.feeder++,
          nama: 'Feeder 1',
          warna: FEEDER_WARNA[0],
          lipat: false,
          sembunyi: false,
          indukId: null,
          joinJarak: 0,
          peta: [],
        };
        draft.feeders.push(f);
        addTubeHelper(draft, c, coreCount, f.id);
      }
      let fid =
        draft.feederAktif !== null && draft.feeders.some((f) => f.id === draft.feederAktif)
          ? draft.feederAktif
          : draft.feeders[0].id;
      if (draft.feederAktif === null && draft.feeders.length > 1) {
        const L = hitungLayout(draft);
        let bestDist = Infinity;
        for (const p of L.pita) {
          const bandTop = p.atas - BOX_H - 120;
          const bandBot = p.bawah + 40;
          const dist =
            worldY < bandTop ? bandTop - worldY : worldY > bandBot ? worldY - bandBot : 0;
          if (dist < bestDist) {
            bestDist = dist;
            fid = p.feeder.id;
          }
        }
      }
      const nb: OdpBox = {
        id: c.box++,
        x: 0,
        y: 0,
        w: boxWidthInitial(RASIO_BAWAAN, null, `1:${RASIO_BAWAAN}`),
        h: BOX_H,
        numOutputs: RASIO_BAWAAN,
        feederId: fid,
        jarak: 0,
        tahap: [{ r: RASIO_BAWAAN, dari: -1, dariPort: 0 }],
        nama: null,
        alamat: null,
        koor: null,
      };
      const siblings = boxFeeder(draft, fid);
      if (!siblings.length) {
        if (!draft.boxes.length) draft.baseY = worldY;
        nb.jarak = 0;
        draft.boxes.push(nb);
        return;
      }
      let k = siblings.findIndex((b) => worldX < centerOf(b));
      if (k === -1) k = siblings.length;
      if (k === 0) {
        nb.jarak = 0;
        siblings[0].jarak = Math.max(minGapBetween(nb, siblings[0]), centerOf(siblings[0]) - worldX);
        draft.boxes.splice(draft.boxes.indexOf(siblings[0]), 0, nb);
      } else if (k === siblings.length) {
        const prev = siblings[k - 1];
        nb.jarak = Math.max(minGapBetween(prev, nb), worldX - centerOf(prev));
        draft.boxes.splice(draft.boxes.indexOf(prev) + 1, 0, nb);
      } else {
        const prev = siblings[k - 1];
        const next = siblings[k];
        const old = next.jarak || ODP_SPACING;
        nb.jarak = Math.max(minGapBetween(prev, nb), worldX - centerOf(prev));
        next.jarak = Math.max(minGapBetween(nb, next), old - nb.jarak);
        draft.boxes.splice(draft.boxes.indexOf(next), 0, nb);
      }
    });
  };

  const handleMoveBox = (boxId: number, newX: number, targetIdx: number) => {
    commit((draft) => {
      const box = draft.boxes.find((b) => b.id === boxId);
      if (!box) return;
      const siblings = boxFeeder(draft, box.feederId);
      const idx = siblings.indexOf(box);
      if (targetIdx !== idx) {
        const urut = siblings.slice();
        urut.splice(idx, 1);
        urut.splice(targetIdx, 0, box);
        const oldGaps = siblings.map((b) => b.jarak || 0);
        urut.forEach((b, i) => {
          b.jarak = i === 0 ? 0 : oldGaps[i] || ODP_SPACING;
        });
        const slots = draft.boxes
          .map((b, i) => (b.feederId === box.feederId ? i : -1))
          .filter((i) => i >= 0);
        slots.forEach((pi, k) => {
          draft.boxes[pi] = urut[k];
        });
      } else if (draft.skalaJarak === 'nyata') {
        const delta = newX - box.x;
        if (idx > 0) {
          siblings[idx].jarak = Math.max(0, (siblings[idx].jarak || 0) + delta);
          if (idx < siblings.length - 1) {
            siblings[idx + 1].jarak = Math.max(0, (siblings[idx + 1].jarak || 0) - delta);
          }
        } else if (siblings.length > 1) {
          siblings[1].jarak = Math.max(0, (siblings[1].jarak || 0) + delta);
        }
      }
    });
  };

  const handleDeleteBox = (box: OdpBox) => {
    const nS = items.connectors.filter((c) => c.boxId === box.id).length;
    const nL = items.links.filter((l) => l.aBoxId === box.id || l.bBoxId === box.id).length;
    setDialog({
      type: 'confirm',
      title: `Hapus ${noODP(items, box)}?`,
      message:
        nS || nL
          ? `Ikut terhapus: ${nS} splicing dan ${nL} jumper. Core yang terpotong akan tersambung kembali.`
          : 'Kotak ODP ini akan dihapus dari jalur.',
      danger: true,
      confirmLabel: 'Hapus ODP',
      onConfirm: () => {
        commit((draft) => {
          const siblings = boxFeeder(draft, box.feederId);
          const ki = siblings.findIndex((b) => b.id === box.id);
          if (ki === 0 && siblings.length > 1) siblings[1].jarak = 0;
          else if (ki > 0 && ki < siblings.length - 1) {
            siblings[ki + 1].jarak = (siblings[ki + 1].jarak || 0) + (siblings[ki].jarak || 0);
          }
          draft.connectors = draft.connectors.filter((c) => c.boxId !== box.id);
          draft.links = draft.links.filter((l) => l.aBoxId !== box.id && l.bBoxId !== box.id);
          draft.boxes = draft.boxes.filter((b) => b.id !== box.id);
        });
        if (fokusBox === box.id) setFokusBox(null);
        notify(`${noODP(items, box)} dihapus.`, 'info');
      },
    });
  };

  // Remap connector & link port indices cleanly when splitter stages change
  const mutateStages = (
    boxId: number,
    mutator: (box: OdpBox) => void
  ) => {
    commit((draft) => {
      const box = draft.boxes.find((b) => b.id === boxId);
      if (!box) return;
      const before = portBebas(box);
      const key = (f: { tahap: number; port: number }) => `${f.tahap}:${f.port}`;
      const cMap = new Map<number, string>();
      const lMap = new Map<string, string>();
      draft.connectors.forEach((c) => {
        if (c.boxId === box.id && c.portType === 'out' && before[c.portIdx]) {
          cMap.set(c.id, key(before[c.portIdx]));
        }
      });
      draft.links.forEach((l) => {
        if (l.aBoxId === box.id && l.aType === 'out' && before[l.aIdx]) {
          lMap.set(`${l.id}:a`, key(before[l.aIdx]));
        }
        if (l.bBoxId === box.id && l.bType === 'out' && before[l.bIdx]) {
          lMap.set(`${l.id}:b`, key(before[l.bIdx]));
        }
      });

      mutator(box);

      const after = portBebas(box);
      const findIdx = (k: string | undefined) => (k ? after.findIndex((f) => key(f) === k) : -1);
      draft.connectors = draft.connectors.filter((c) => {
        if (c.boxId !== box.id || c.portType !== 'out') return true;
        const ni = findIdx(cMap.get(c.id));
        if (ni < 0) return false;
        c.portIdx = ni;
        return true;
      });
      draft.links = draft.links.filter((l) => {
        let keep = true;
        if (l.aBoxId === box.id && l.aType === 'out') {
          const ni = findIdx(lMap.get(`${l.id}:a`));
          if (ni < 0) keep = false;
          else l.aIdx = ni;
        }
        if (l.bBoxId === box.id && l.bType === 'out') {
          const ni = findIdx(lMap.get(`${l.id}:b`));
          if (ni < 0) keep = false;
          else l.bIdx = ni;
        }
        return keep;
      });
      segarkanBox(draft, box);
    });
  };

  // Splice / Link mutations
  const handleAddConnector = (
    cableId: number,
    boxId: number,
    portType: 'in' | 'out',
    portIdx: number,
    dir: 'left' | 'right',
    wantX?: number
  ) => {
    if (portTaken(items, boxId, portType, portIdx)) {
      notify('Port ini sudah terpakai.', 'warn');
      return;
    }
    commit((draft, c) => {
      const cable = draft.cables.find((x) => x.id === cableId);
      const box = draft.boxes.find((x) => x.id === boxId);
      if (!cable || !box) return;
      const px = getPortPos(draft, box, portType, portIdx).x;
      draft.connectors.push({
        id: c.conn++,
        cableId,
        boxId,
        portType,
        portIdx,
        dir,
        tx: resolveCut(draft, cableId, boxId, px, dir, wantX),
        color: cable.color,
      });
    });
  };

  const handleAddLink = (
    a: { boxId: number; portType: 'in' | 'out'; portIdx: number },
    b: { boxId: number; portType: 'in' | 'out'; portIdx: number }
  ) => {
    if (
      portTaken(items, a.boxId, a.portType, a.portIdx) ||
      portTaken(items, b.boxId, b.portType, b.portIdx)
    ) {
      notify('Salah satu port sudah terpakai.', 'warn');
      return;
    }
    commit((draft, c) => {
      draft.links.push({
        id: c.link++,
        color: jumperColor,
        nama: null,
        catatan: null,
        aBoxId: a.boxId,
        aType: a.portType,
        aIdx: a.portIdx,
        bBoxId: b.boxId,
        bType: b.portType,
        bIdx: b.portIdx,
        lane: draft.links.length % 4,
      });
    });
    notify('Kabel jumper antar ODP ditambahkan.', 'ok');
  };

  const handleDeleteConnector = (conn: SpliceConnector) => {
    setDialog({
      type: 'confirm',
      title: 'Hapus splicing?',
      message: 'Sambungan core ke port splitter ini akan dihapus.',
      danger: true,
      confirmLabel: 'Hapus',
      onConfirm: () => {
        commit((draft) => {
          draft.connectors = draft.connectors.filter((c) => c.id !== conn.id);
        });
      },
    });
  };

  const handleDeleteLink = (link: JumperLink) => {
    setDialog({
      type: 'confirm',
      title: 'Hapus kabel jumper?',
      message: 'Sambungan jumper precon antar ODP ini akan dihapus.',
      danger: true,
      confirmLabel: 'Hapus',
      onConfirm: () => {
        commit((draft) => {
          draft.links = draft.links.filter((l) => l.id !== link.id);
        });
      },
    });
  };

  const handleFlipConnectorDir = (connId: number) => {
    commit((draft) => {
      const c = draft.connectors.find((x) => x.id === connId);
      if (!c) return;
      c.dir = c.dir === 'left' ? 'right' : 'left';
      const box = draft.boxes.find((b) => b.id === c.boxId);
      if (box) {
        const px = getPortPos(draft, box, c.portType, c.portIdx).x;
        c.tx = resolveCut(draft, c.cableId, c.boxId, px, c.dir, undefined, c.id);
      }
    });
  };

  const handleCleanDuplicates = () => {
    const dupIds = findDuplicateCoreIds(items);
    if (!dupIds.length) {
      notify('Tidak ditemukan core dobel.', 'ok');
      return;
    }
    setDialog({
      type: 'confirm',
      title: 'Bersihkan core dobel',
      message: `${dupIds.length} core dobel tanpa sambungan ditemukan. Hapus sekarang?`,
      danger: true,
      confirmLabel: 'Hapus core dobel',
      onConfirm: () => {
        commit((draft) => {
          const rm = new Set(dupIds);
          draft.cables = draft.cables.filter((c) => !rm.has(c.id));
        });
        notify(`${dupIds.length} core dobel dihapus.`, 'ok');
      },
    });
  };

  const handleClearCanvas = () => {
    setDialog({
      type: 'confirm',
      title: 'Kosongkan lembar kerja?',
      message: 'Seluruh feeder, core, ODP, OLT, dan splicing pada lembar kerja akan dihapus.',
      danger: true,
      confirmLabel: 'Kosongkan',
      onConfirm: () => {
        const empty = createEmptyState();
        setItems(empty.items);
        setCounters(empty.counters);
        setHistory([{ items: cloneItems(empty.items), counters: { ...empty.counters } }]);
        setHistoryIdx(0);
        setFokusBox(null);
        setFokusCore(null);
        setSplitterMenu(null);
        setDirty(true);
        notify('Lembar kerja dikosongkan.', 'info');
      },
    });
  };

  // Load / New / JSON Import
  const applyLoadedPayload = (
    raw: unknown,
    id: string | null,
    name: string | null,
    handle: JsonFileHandle | null = null,
    persistToServer = false
  ) => {
    try {
      const norm = normalizePayload(raw);
      const nextPayload: ProjectPayload = {
        format: 4,
        items: cloneItems(norm.items),
        urut: { ...norm.counters },
        tampilan: { ...norm.view },
      };
      const nextName = name || 'Proyek JSON';
      fileHandleRef.current = handle;
      setItems(norm.items);
      setCounters(norm.counters);
      setView(norm.view);
      setProjectId(id);
      setProjectName(nextName);
      setHistory([{ items: cloneItems(norm.items), counters: { ...norm.counters } }]);
      setHistoryIdx(0);
      setFokusBox(null);
      setFokusCore(null);
      setSplitterMenu(null);
      setDirty(false);
      if (persistToServer) {
        void saveServerProject(id, nextName, nextPayload)
          .then((saved) => {
            setServerReady(true);
            setProjectId(saved.id);
            setProjectName(saved.nama);
            setActiveProjectId(saved.id);
            void refreshServerProjects(false);
            notify(`File "${saved.file || sanitizeJsonFilename(saved.nama)}" disimpan ke server.`, 'ok');
          })
          .catch((err) => {
            notify(`Dibuka lokal (gagal simpan ke server: ${(err as Error).message})`, 'warn');
          });
      } else {
        setActiveProjectId(id);
        if (id && serverReady) {
          void setServerActiveProject(id).catch(() => {});
        }
        notify(`File "${sanitizeJsonFilename(nextName)}" dibuka dari server.`, 'ok');
      }
    } catch (err) {
      notify(`Gagal membaca file JSON: ${(err as Error).message}`, 'err');
    }
  };

  const handleNewProject = () => {
    const empty = createEmptyState();
    fileHandleRef.current = null;
    setItems(empty.items);
    setCounters(empty.counters);
    setView({ scale: 0.9, offsetX: 36, offsetY: 60 });
    setProjectId(null);
    setProjectName(null);
    setActiveProjectId(null);
    if (serverReady) {
      void setServerActiveProject(null).catch(() => {});
    }
    setHistory([{ items: cloneItems(empty.items), counters: { ...empty.counters } }]);
    setHistoryIdx(0);
    setFokusBox(null);
    setFokusCore(null);
    setProjectsOpen(false);
    setDirty(false);
    notify('Proyek baru siap dimulai. Klik Simpan untuk menyimpannya di server.', 'info');
  };

  const handleLoadDemo = () => {
    const demo = createDemoSavedProject();
    applyLoadedPayload(demo.data, demo.id, demo.nama, null, true);
    setProjectsOpen(false);
  };

  const viewLabel =
    activeView === 'ringkasan'
      ? 'Ringkasan'
      : activeView === 'peta'
        ? 'Peta lokasi'
        : activeView === 'olt'
          ? 'Manajemen OLT'
          : activeView === 'otb'
            ? 'Manajemen OTB'
            : 'Lembar kerja';

  const activeMenuBox = splitterMenu
    ? items.boxes.find((b) => b.id === splitterMenu.boxId) || null
    : null;

  const navItems: { id: AppView; label: string; shortLabel: string; icon: React.ReactNode }[] = [
    { id: 'ringkasan', label: 'Ringkasan', shortLabel: 'Ringkas', icon: <LayoutDashboard className="h-[18px] w-[18px]" /> },
    { id: 'desain', label: 'Lembar kerja', shortLabel: 'Desain', icon: <GitBranch className="h-[18px] w-[18px]" /> },
    { id: 'peta', label: 'Peta lokasi', shortLabel: 'Peta', icon: <MapPin className="h-[18px] w-[18px]" /> },
    { id: 'olt', label: 'Manajemen OLT', shortLabel: 'OLT', icon: <Server className="h-[18px] w-[18px]" /> },
    { id: 'otb', label: 'Manajemen OTB', shortLabel: 'OTB', icon: <Layers className="h-[18px] w-[18px]" /> },
  ];

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-ink text-txt md:flex-row">
      {/* Desktop Icon Rail with signature 12-core optical fiber ribbon */}
      <nav
        aria-label="Navigasi utama"
        className="fiber-ribbon relative hidden w-[56px] shrink-0 flex-col items-center gap-1.5 border-r border-line bg-panel py-3 md:flex"
      >
        {navItems.map((n) => {
          const active = activeView === n.id;
          return (
            <button
              key={n.id}
              type="button"
              onClick={() => setActiveView(n.id)}
              aria-label={n.label}
              title={n.label}
              aria-current={active ? 'page' : undefined}
              className={`relative grid h-10 w-10 place-items-center rounded-lg transition-colors ${
                active
                  ? 'bg-raise2 text-txt'
                  : 'text-muted hover:bg-raise hover:text-txt'
              }`}
            >
              {active && (
                <span className="absolute -left-2 top-2 bottom-2 w-[3px] rounded-full bg-biru" />
              )}
              {n.icon}
            </button>
          );
        })}
        <div className="flex-1" />
        <button
          type="button"
          onClick={() => setSideOpen((o) => !o)}
          aria-label={sideOpen ? 'Sembunyikan panel kiri' : 'Tampilkan panel kiri'}
          title={sideOpen ? 'Sembunyikan panel kiri' : 'Tampilkan panel kiri'}
          className="grid h-10 w-10 place-items-center rounded-lg text-muted transition-colors hover:bg-raise hover:text-txt"
        >
          <PanelLeft className="h-[18px] w-[18px]" />
        </button>
      </nav>

      {/* Main Column */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="flex h-[52px] shrink-0 items-center gap-2 overflow-x-auto border-b border-line bg-panel px-2.5">
          {/* Zone 1: Brand Title */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setSideOpen((o) => !o)}
              aria-label="Toggle panel kiri"
              className="grid h-8 w-8 place-items-center rounded-md bg-raise text-muted hover:text-txt md:hidden"
            >
              <PanelLeft className="h-4 w-4" />
            </button>
            <div className="flex items-baseline gap-2 whitespace-nowrap">
              <span className="font-display text-[16px] font-bold tracking-tight text-txt">
                FTTH Core
              </span>
              <span className="hidden text-[11px] font-medium text-muted 2xl:inline">
                {viewLabel}
              </span>
            </div>
          </div>

          <div className="h-5 w-px shrink-0 bg-line" />

          {/* Workspace tool controls */}
          {activeView === 'desain' && (
            <>
              <div
                role="group"
                aria-label="Alat desain"
                className="flex shrink-0 items-center rounded-lg border border-line bg-ink p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setMode('select')}
                  title="Mode pilih & geser kanvas (Esc)"
                  className={`flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-[11.5px] font-medium transition-colors ${
                    mode === 'select'
                      ? 'bg-biru text-white'
                      : 'text-muted hover:text-txt'
                  }`}
                >
                  <MousePointer2 className="h-3 w-3" />
                  Pilih
                </button>
                {(
                  [
                    { id: 'cable', no: '01', label: 'Feeder' },
                    { id: 'box', no: '02', label: 'Splitter' },
                    { id: 'connect', no: '03', label: 'Splicing' },
                  ] as const
                ).map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => setMode(tool.id)}
                    title={
                      tool.id === 'box'
                        ? 'Klik 2× di area kosong untuk memasang ODP'
                        : undefined
                    }
                    className={`flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-[11.5px] font-medium transition-colors ${
                      mode === tool.id
                        ? 'bg-biru text-white'
                        : 'text-muted hover:text-txt'
                    }`}
                  >
                    <span className="font-mono text-[9.5px] opacity-80">{tool.no}</span>
                    {tool.label}
                  </button>
                ))}
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <label htmlFor="coreSel" className="text-[11px] text-dim">
                  Core
                </label>
                <select
                  id="coreSel"
                  value={coreCount}
                  onChange={(e) => setCoreCount(Number(e.target.value))}
                  className="rounded-md border border-line bg-ink px-1.5 py-1 font-mono text-[11.5px] text-txt"
                >
                  {[2, 4, 6, 8, 12].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>

              <div className="hidden shrink-0 items-center gap-1 xl:flex">
                <label htmlFor="jumperSel" className="text-[11px] text-dim">
                  Jumper
                </label>
                <select
                  id="jumperSel"
                  value={jumperColor}
                  onChange={(e) => setJumperColor(e.target.value)}
                  className="max-w-[116px] rounded-md border border-line bg-ink px-1.5 py-1 text-[11.5px] text-txt"
                >
                  {JUMPER_COLORS.map((j) => (
                    <option key={j.value} value={j.value}>
                      {j.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <label htmlFor="boxDispSel" className="text-[11px] text-dim">
                  Kotak
                </label>
                <select
                  id="boxDispSel"
                  value={items.tampilODP}
                  onChange={(e) =>
                    commit((d) => {
                      d.tampilODP = e.target.value as BoxDisplay;
                    })
                  }
                  className="rounded-md border border-line bg-ink px-1.5 py-1 text-[11.5px] text-txt"
                >
                  <option value="lengkap">Lengkap</option>
                  <option value="ringkas">Ringkas</option>
                </select>
              </div>

              <div className="hidden shrink-0 items-center gap-1 lg:flex">
                <label htmlFor="scaleSel" className="text-[11px] text-dim">
                  Skala
                </label>
                <select
                  id="scaleSel"
                  value={items.skalaJarak}
                  onChange={(e) =>
                    commit((d) => {
                      d.skalaJarak = e.target.value as DistanceScale;
                    })
                  }
                  className="rounded-md border border-line bg-ink px-1.5 py-1 text-[11.5px] text-txt"
                >
                  <option value="padat">Padat</option>
                  <option value="nyata">Sebenarnya</option>
                  <option value="seragam">Seragam</option>
                </select>
              </div>
            </>
          )}

          {/* Right actions */}
          <div className="ml-auto flex shrink-0 items-center gap-1">
            {activeView === 'desain' && (
              <>
                <button
                  type="button"
                  onClick={() => stepOdp(-1)}
                  aria-label="ODP sebelumnya"
                  title="ODP sebelumnya"
                  className="grid h-7 w-7 place-items-center rounded-md bg-raise text-txt hover:bg-raise2"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={fitAll}
                  className="whitespace-nowrap rounded-md bg-raise px-2 py-1 text-[11.5px] font-medium text-txt hover:bg-raise2"
                >
                  Muat semua
                </button>
                <button
                  type="button"
                  onClick={() => stepOdp(1)}
                  aria-label="ODP berikutnya"
                  title="ODP berikutnya"
                  className="grid h-7 w-7 place-items-center rounded-md bg-raise text-txt hover:bg-raise2"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <div className="mx-0.5 h-5 w-px bg-line" />
              </>
            )}

            <button
              type="button"
              disabled={saving}
              onClick={() => performSave()}
              title="Simpan konfigurasi ke server (Ctrl+S)"
              className="flex items-center gap-1 whitespace-nowrap rounded-md bg-biru px-2.5 py-1 text-[11.5px] font-semibold text-white hover:opacity-90 disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
            <button
              type="button"
              onClick={() => {
                setProjectsOpen(true);
                void refreshServerProjects(true);
              }}
              className="flex items-center gap-1 whitespace-nowrap rounded-md bg-raise px-2 py-1 text-[11.5px] font-medium text-txt hover:bg-raise2"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              Proyek
            </button>

            <div className="mx-0.5 h-5 w-px bg-line" />

            <button
              type="button"
              onClick={undo}
              disabled={historyIdx <= 0}
              aria-label="Urungkan"
              title="Urungkan (Ctrl+Z)"
              className="grid h-7 w-7 place-items-center rounded-md bg-raise text-txt hover:bg-raise2 disabled:opacity-35"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={historyIdx >= history.length - 1}
              aria-label="Ulangi"
              title="Ulangi (Ctrl+Y)"
              className="grid h-7 w-7 place-items-center rounded-md bg-raise text-txt hover:bg-raise2 disabled:opacity-35"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setPowerOpen(true)}
              className="flex items-center gap-1 whitespace-nowrap rounded-md bg-raise px-2 py-1 text-[11.5px] font-medium text-txt hover:bg-raise2"
            >
              <Zap className="h-3.5 w-3.5 text-jingga" />
              Daya optik
            </button>

            {activeView === 'desain' && (
              <>
                <button
                  type="button"
                  onClick={handleCleanDuplicates}
                  aria-label="Bersihkan core dobel"
                  title="Bersihkan core dobel"
                  className="grid h-7 w-7 place-items-center rounded-md bg-raise text-muted hover:bg-raise2 hover:text-txt"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleClearCanvas}
                  aria-label="Kosongkan lembar kerja"
                  title="Kosongkan lembar kerja"
                  className="grid h-7 w-7 place-items-center rounded-md bg-raise text-muted hover:bg-merah hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </header>

        {/* Body Area */}
        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          {activeView === 'desain' && (
            <>
              <div
                className={`${
                  sideOpen ? 'absolute inset-y-0 left-0 z-30 md:static' : 'hidden'
                } h-full shadow-xl md:shadow-none`}
              >
                <SidePanel
                  items={items}
                  open={sideOpen}
                  fokusCore={fokusCore}
                  fokusBox={fokusBox}
                  fokusBoxCores={fokusBoxCores}
                  onCloseMobile={() => setSideOpen(false)}
                  onSelectFeeder={(id) => {
                    commit((d) => {
                      d.feederAktif = id === null ? null : d.feederAktif === id ? null : id;
                    });
                    requestAnimationFrame(() => fitAll());
                  }}
                  onToggleAllTubes={(fold) =>
                    commit((d) => {
                      d.tubes.forEach((t) => {
                        t.lipat = fold;
                        t.sembunyi = false;
                      });
                    })
                  }
                  onToggleTube={(tubeId, field) =>
                    commit((d) => {
                      const t = d.tubes.find((x) => x.id === tubeId);
                      if (!t) return;
                      t[field] = !t[field];
                      if (field === 'sembunyi' && t.sembunyi) t.lipat = true;
                    })
                  }
                  onDeleteTube={handleDeleteTube}
                  onToggleFeeder={(feederId, field) =>
                    commit((d) => {
                      const f = d.feeders.find((x) => x.id === feederId);
                      if (!f) return;
                      f[field] = !f[field];
                      if (field === 'sembunyi' && f.sembunyi) f.lipat = true;
                    })
                  }
                  onRenameFeeder={handleRenameFeeder}
                  onDeleteFeeder={handleDeleteFeeder}
                  onAddFeeder={handleAddFeeder}
                  onAddBranch={handleAddBranch}
                  onOpenJoinMapping={(fid) => setJoinBoxFeederId(fid)}
                  onEditJoinDistance={handleEditJoinDistance}
                  onDetachBranch={handleDetachBranch}
                  onFocusCore={(cid) => {
                    setFokusBox(null);
                    setFokusCore((prev) => (prev === cid ? null : cid));
                  }}
                  onClearFocus={() => {
                    setFokusCore(null);
                    setFokusBox(null);
                  }}
                  onJumpOdp={jumpToOdp}
                  onFitAll={fitAll}
                />
              </div>

              <main className="relative min-w-0 flex-1">
                {items.feederAktif === null && items.feeders.length > 0 ? (
                  <TopologyOverview
                    items={items}
                    onOpenFeeder={openFeederDetail}
                    onOpenJoinBox={(fid) => setJoinBoxFeederId(fid)}
                  />
                ) : (
                  <>
                    <SpliceCanvas
                      items={items}
                      mode={mode}
                      view={view}
                      fokusCore={fokusCore}
                      fokusBox={fokusBox}
                      fokusBoxCores={fokusBoxCores}
                      onViewChange={setView}
                      onPlaceFirstFeeder={handlePlaceFirstFeeder}
                      onAddBoxAt={handleAddBoxAt}
                      onOpenSplitterMenu={(box, x, y) => setSplitterMenu({ boxId: box.id, x, y })}
                      onCloseSplitterMenu={() => setSplitterMenu(null)}
                      onAddConnector={handleAddConnector}
                      onAddLink={handleAddLink}
                      onDeleteConnector={handleDeleteConnector}
                      onDeleteLink={handleDeleteLink}
                      onFlipConnectorDir={handleFlipConnectorDir}
                      onDeleteBox={handleDeleteBox}
                      onMoveBox={handleMoveBox}
                      onNotify={notify}
                      onFitAll={fitAll}
                    />
                    {items.feederAktif !== null && items.feeders.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          commit((d) => {
                            d.feederAktif = null;
                          });
                        }}
                        className="absolute left-3 top-3 z-10 flex items-center gap-1 rounded-lg border border-line bg-panel/95 px-2.5 py-1.5 text-[11.5px] font-medium text-txt shadow-sm transition hover:bg-raise"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Semua feeder
                      </button>
                    )}
                  </>
                )}
              </main>
            </>
          )}

          {activeView === 'ringkasan' && (
            <main className="min-w-0 flex-1">
              <DashboardView
                items={items}
                onOpenDesign={() => setActiveView('desain')}
                onFocusFeeder={(fid) => {
                  commit((d) => {
                    const f = d.feeders.find((x) => x.id === fid);
                    if (f) {
                      f.lipat = false;
                      f.sembunyi = false;
                    }
                    d.feederAktif = fid;
                  });
                  setActiveView('desain');
                }}
                onFocusOdp={jumpToOdp}
                onOpenOdpInfo={(id) => setInfoBoxId(id)}
              />
            </main>
          )}

          {activeView === 'peta' && (
            <main className="min-w-0 flex-1">
              <MapView
                items={items}
                projectName={projectName}
                onOpenOdpInfo={(id) => setInfoBoxId(id)}
                onNotify={notify}
              />
            </main>
          )}

          {activeView === 'olt' && (
            <main className="min-w-0 flex-1">
              <OltView
                items={items}
                onOpenOtb={() => setActiveView('otb')}
                onAddOlt={() =>
                  commit((d, c) => {
                    const idx = d.olts.length;
                    d.olts.push({
                      id: c.olt++,
                      nama: `OLT ${idx + 1}`,
                      merek: 'HSGQ',
                      model: '',
                      lokasi: '',
                      sfpBawaan: 5,
                      ports: Array.from({ length: 4 }, (_, i) => ({
                        no: i + 1,
                        otbId: null,
                        otbPortNo: null,
                        feederId: null,
                        cableId: null,
                        sfp: 5,
                        catatan: '',
                      })),
                    });
                  }, true)
                }
                onUpdateOlt={(id, patch) =>
                  commit((d) => {
                    const o = d.olts.find((x) => x.id === id);
                    if (o) Object.assign(o, patch);
                  }, true)
                }
                onSetOltPortCount={(id, count) =>
                  commit((d) => {
                    const o = d.olts.find((x) => x.id === id);
                    if (!o) return;
                    const clamped = Math.max(1, Math.min(16, count));
                    while (o.ports.length < clamped) {
                      o.ports.push({
                        no: o.ports.length + 1,
                        otbId: null,
                        otbPortNo: null,
                        feederId: null,
                        cableId: null,
                        sfp: o.sfpBawaan || 5,
                        catatan: '',
                      });
                    }
                    o.ports.length = clamped;
                    o.ports.forEach((p, i) => {
                      p.no = i + 1;
                    });
                  }, true)
                }
                onUpdatePort={(oltId, portNo, patch) =>
                  commit((d) => {
                    const o = d.olts.find((x) => x.id === oltId);
                    const p = o?.ports.find((x) => x.no === portNo);
                    if (p) Object.assign(p, patch);
                  }, true)
                }
                onDeleteOlt={(id) => {
                  const o = items.olts.find((x) => x.id === id);
                  if (!o) return;
                  setDialog({
                    type: 'confirm',
                    title: `Hapus ${o.nama}?`,
                    message: 'Penugasan port PON pada perangkat ini akan dihapus.',
                    danger: true,
                    confirmLabel: 'Hapus OLT',
                    onConfirm: () => {
                      commit((d) => {
                        d.olts = d.olts.filter((x) => x.id !== id);
                      }, true);
                      notify(`${o.nama} dihapus.`, 'info');
                    },
                  });
                }}
              />
            </main>
          )}

          {activeView === 'otb' && (
            <main className="min-w-0 flex-1">
              <OtbView
                items={items}
                onOpenOlt={() => setActiveView('olt')}
                onAddOtb={() =>
                  commit((d, c) => {
                    d.otbs = Array.isArray(d.otbs) ? d.otbs : [];
                    const idx = d.otbs.length;
                    const cap = 12;
                    d.otbs.push({
                      id: c.otb++,
                      nama: `OTB ${idx + 1}`,
                      kapasitas: cap,
                      tipeKonektor: 'SC/APC',
                      lokasi: '',
                      ports: Array.from({ length: cap }, (_, i) => ({
                        no: i + 1,
                        feederId: null,
                        cableId: null,
                        catatan: '',
                      })),
                    });
                  }, true)
                }
                onUpdateOtb={(id, patch) =>
                  commit((d) => {
                    const b = (d.otbs || []).find((x) => x.id === id);
                    if (b) Object.assign(b, patch);
                  }, true)
                }
                onSetOtbPortCount={(id, count) =>
                  commit((d) => {
                    const b = (d.otbs || []).find((x) => x.id === id);
                    if (!b) return;
                    const clamped = Math.max(4, Math.min(48, count));
                    b.kapasitas = clamped;
                    while (b.ports.length < clamped) {
                      b.ports.push({
                        no: b.ports.length + 1,
                        feederId: null,
                        cableId: null,
                        catatan: '',
                      });
                    }
                    b.ports.length = clamped;
                    b.ports.forEach((p, i) => {
                      p.no = i + 1;
                    });
                    // Clear OLT references pointing to trimmed OTB ports
                    (d.olts || []).forEach((olt) => {
                      olt.ports.forEach((p) => {
                        if (p.otbId === id && p.otbPortNo !== null && p.otbPortNo !== undefined && p.otbPortNo > clamped) {
                          p.otbPortNo = null;
                        }
                      });
                    });
                  }, true)
                }
                onUpdateOtbPort={(otbId, portNo, patch) =>
                  commit((d) => {
                    const b = (d.otbs || []).find((x) => x.id === otbId);
                    const p = b?.ports.find((x) => x.no === portNo);
                    if (p) Object.assign(p, patch);
                  }, true)
                }
                onDeleteOtb={(id) => {
                  const b = (items.otbs || []).find((x) => x.id === id);
                  if (!b) return;
                  setDialog({
                    type: 'confirm',
                    title: `Hapus ${b.nama}?`,
                    message:
                      'Sambungan patchcord dari OLT yang mengarah ke OTB ini akan dilepas.',
                    danger: true,
                    confirmLabel: 'Hapus OTB',
                    onConfirm: () => {
                      commit((d) => {
                        d.otbs = (d.otbs || []).filter((x) => x.id !== id);
                        (d.olts || []).forEach((olt) => {
                          olt.ports.forEach((p) => {
                            if (p.otbId === id) {
                              p.otbId = null;
                              p.otbPortNo = null;
                            }
                          });
                        });
                      }, true);
                      notify(`${b.nama} dihapus.`, 'info');
                    },
                  });
                }}
              />
            </main>
          )}
        </div>

        {/* Bottom Status Bar (real data counts + save state) */}
        <footer className="hidden h-[28px] shrink-0 items-center gap-3 overflow-hidden border-t border-line bg-panel px-3.5 font-mono text-[10.5px] tabular-nums text-muted md:flex">
          <div className="flex shrink-0 items-center gap-3 whitespace-nowrap">
            <span>
              OTB <strong className="text-txt">{(items.otbs || []).length}</strong>
            </span>
            <span>
              FEEDER <strong className="text-txt">{items.feeders.length}</strong>
            </span>
            <span>
              TUBE <strong className="text-txt">{items.tubes.length}</strong>
            </span>
            <span>
              CORE <strong className="text-txt">{items.cables.length}</strong>
            </span>
            <span>
              ODP <strong className="text-txt">{items.boxes.length}</strong>
            </span>
            <span>
              SPLICE <strong className="text-txt">{items.connectors.length}</strong>
            </span>
            <span>
              JUMPER <strong className="text-txt">{items.links.length}</strong>
            </span>
          </div>

          <div className="h-3.5 w-px shrink-0 bg-line" />

          <span className="shrink-0 whitespace-nowrap text-dim">
            {projectName
              ? `${projectName} · ${
                  dirty
                    ? serverReady
                      ? 'belum disimpan ke server'
                      : 'belum disimpan'
                    : serverReady
                      ? 'tersimpan di server'
                      : 'mode cadangan'
                }`
              : serverReady
                ? 'Proyek baru · belum disimpan ke server'
                : 'Belum disimpan'}
          </span>

          <span className="hidden shrink-0 whitespace-nowrap text-dim/80 lg:inline">
            {serverReady ? serverDataDir : 'Server belum terhubung'}
          </span>

          <span className="ml-auto hidden min-w-0 truncate text-dim 2xl:block">
            Spasi + seret: geser · Gulir: zoom · Klik-kanan splice/ODP: hapus · Klik 2× splice: balik arah
          </span>
        </footer>

        {/* Mobile Bottom Navigation */}
        <nav
          aria-label="Navigasi seluler"
          className="flex h-[52px] shrink-0 items-center justify-around border-t border-line bg-panel md:hidden"
        >
          {navItems.map((n) => {
            const active = activeView === n.id;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => setActiveView(n.id)}
                className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium ${
                  active ? 'text-biru' : 'text-muted'
                }`}
              >
                {n.icon}
                <span>{n.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Splitter Popup */}
      <SplitterPopup
        items={items}
        box={activeMenuBox}
        position={splitterMenu ? { x: splitterMenu.x, y: splitterMenu.y } : { x: 0, y: 0 }}
        onClose={() => setSplitterMenu(null)}
        onSaveMeta={(boxId, patch) => {
          commit((d) => {
            const b = d.boxes.find((x) => x.id === boxId);
            if (!b) return;
            b.nama = patch.nama;
            b.alamat = patch.alamat;
            b.koor = patch.koor;
            b.jarak = patch.jarak;
            segarkanBox(d, b);
          });
          notify('Data ODP diperbarui.', 'ok');
        }}
        onMoveFeeder={(boxId, feederId) => {
          commit((d) => {
            const b = d.boxes.find((x) => x.id === boxId);
            if (!b || b.feederId === feederId) return;
            const targetSiblings = boxFeeder(d, feederId);
            b.feederId = feederId;
            b.jarak = targetSiblings.length ? ODP_SPACING : 0;
            d.boxes = d.boxes.filter((x) => x.id !== boxId);
            const updatedSibs = boxFeeder(d, feederId);
            const insertAt = updatedSibs.length
              ? d.boxes.indexOf(updatedSibs[updatedSibs.length - 1]) + 1
              : d.boxes.length;
            d.boxes.splice(insertAt, 0, b);
          });
        }}
        onAddStage={(boxId) => {
          const b = items.boxes.find((x) => x.id === boxId);
          if (!b) return;
          if (tahapDari(b).length >= 5) {
            notify('Maksimal 5 splitter bertingkat dalam satu ODP.', 'warn');
            return;
          }
          mutateStages(boxId, (box) => {
            const T = tahapDari(box);
            const bebas = portBebas(box);
            const src = bebas[bebas.length - 1];
            T.push(
              src
                ? { r: RASIO_BAWAAN, dari: src.tahap, dariPort: src.port }
                : { r: RASIO_BAWAAN, dari: -1, dariPort: 0 }
            );
          });
        }}
        onChangeStageRatio={(boxId, stageIdx, ratio) => {
          mutateStages(boxId, (box) => {
            const T = tahapDari(box);
            T[stageIdx].r = ratio;
            T.forEach((t) => {
              if (t.dari === stageIdx && t.dariPort >= ratio) {
                t.dari = -1;
                t.dariPort = 0;
              }
            });
          });
        }}
        onChangeStageSource={(boxId, stageIdx, value) => {
          mutateStages(boxId, (box) => {
            const T = tahapDari(box);
            if (value === '-1') {
              T[stageIdx].dari = -1;
              T[stageIdx].dariPort = 0;
            } else {
              const [di, dp] = value.split(':').map(Number);
              T[stageIdx].dari = di;
              T[stageIdx].dariPort = dp;
            }
          });
        }}
        onToggleStageCompact={(boxId, stageIdx) => {
          commit((d) => {
            const b = d.boxes.find((x) => x.id === boxId);
            if (!b) return;
            const t = tahapDari(b)[stageIdx];
            if (!t) return;
            const cur = t.ringkas !== undefined ? t.ringkas : t.r >= 8;
            t.ringkas = !cur;
            segarkanBox(d, b);
          });
        }}
        onDeleteStage={(boxId, stageIdx) => {
          mutateStages(boxId, (box) => {
            const T = tahapDari(box);
            if (T.length <= 1) return;
            T.splice(stageIdx, 1);
            T.forEach((t) => {
              if (t.dari === stageIdx) {
                t.dari = -1;
                t.dariPort = 0;
              } else if (t.dari > stageIdx) {
                t.dari -= 1;
              }
            });
          });
        }}
        onOpenInfo={(id) => setInfoBoxId(id)}
        onOpenClosure={(id) => setClosureBoxId(id)}
        onToggleFocus={(id) => {
          setFokusCore(null);
          setFokusBox((prev) => (prev === id ? null : id));
        }}
        onDeleteBox={handleDeleteBox}
        onNotify={notify}
      />

      {/* Modals */}
      <ProjectsModal
        open={projectsOpen}
        projects={savedProjects}
        activeId={projectId}
        serverDataDir={serverDataDir}
        serverReady={serverReady}
        loading={projectsLoading}
        onClose={() => setProjectsOpen(false)}
        onOpenProject={(p) => {
          void fetchServerProject(p.id)
            .then((full) => {
              applyLoadedPayload(full.data, full.id, full.nama, null, false);
              setProjectsOpen(false);
            })
            .catch((err) => {
              notify(`Gagal membuka dari server: ${(err as Error).message}`, 'err');
            });
        }}
        onDownloadProject={(p) => {
          const filename = sanitizeJsonFilename(p.nama);
          void fetchServerProject(p.id)
            .then((full) => {
              triggerDownload(filename, JSON.stringify(full.data, null, 2), 'application/json');
              notify(`Salinan "${filename}" diunduh.`, 'ok');
            })
            .catch((err) => {
              notify(`Gagal mengunduh dari server: ${(err as Error).message}`, 'err');
            });
        }}
        onDeleteProject={(p) => {
          setDialog({
            type: 'confirm',
            title: 'Hapus file dari server?',
            message: `File "${p.file || sanitizeJsonFilename(p.nama)}" akan dihapus permanen dari folder server (${serverDataDir}).`,
            confirmLabel: 'Hapus permanen',
            danger: true,
            onConfirm: () => {
              void deleteServerProject(p.id)
                .then((res) => {
                  setSavedProjects(res.projects);
                  if (projectId === p.id) {
                    fileHandleRef.current = null;
                    setProjectId(null);
                    setProjectName(null);
                    setDirty(true);
                  }
                  notify(`File "${p.file || p.nama}" dihapus dari server.`, 'info');
                })
                .catch((err) => {
                  notify(`Gagal menghapus dari server: ${(err as Error).message}`, 'err');
                });
            },
          });
        }}
        onNewProject={handleNewProject}
        onLoadDemo={handleLoadDemo}
        onDownloadJson={() => {
          const payload = buildPayload();
          const filename = sanitizeJsonFilename(projectName || 'ftth-core');
          triggerDownload(filename, JSON.stringify(payload, null, 2), 'application/json');
          notify(`Salinan "${filename}" diunduh.`, 'ok');
        }}
        onUploadJson={(content, filename) => {
          applyLoadedPayload(content, null, filename.replace(/\.json$/i, ''), null, true);
          setProjectsOpen(false);
        }}
        onTryNativeOpen={async () => {
          const result = await openJsonFileWithHandle();
          if (result.status === 'unsupported') return false;
          if (result.status === 'opened' && result.content !== undefined) {
            applyLoadedPayload(
              result.content,
              null,
              (result.filename || 'proyek').replace(/\.json$/i, ''),
              result.handle || null,
              true
            );
            setProjectsOpen(false);
          }
          return true;
        }}
      />

      <PowerBudgetModal
        open={powerOpen}
        items={items}
        onClose={() => setPowerOpen(false)}
        onApply={(opt: OpticalConfig) => {
          commit((d) => {
            d.opt = { ...opt };
          }, true);
          notify('Parameter anggaran daya diterapkan.', 'ok');
        }}
        onOpenOdpInfo={(id) => {
          setPowerOpen(false);
          setInfoBoxId(id);
        }}
      />

      <OdpInfoModal
        items={items}
        boxId={infoBoxId}
        onClose={() => setInfoBoxId(null)}
        onSelectBox={(id) => setInfoBoxId(id)}
        onOpenPowerModal={() => {
          setInfoBoxId(null);
          setPowerOpen(true);
        }}
        onEditCoreNote={(cableId) => {
          const cable = items.cables.find((c) => c.id === cableId);
          if (!cable) return;
          setDialog({
            type: 'prompt',
            title: `Catatan Core ${cable.coreId} (${cable.nama})`,
            message: 'Contoh: tujuan, nomor OTDR, atau redaman ukur.',
            defaultValue: cable.catatan || '',
            confirmLabel: 'Simpan',
            onConfirm: (val) => {
              commit((d) => {
                const c = d.cables.find((x) => x.id === cableId);
                if (c) c.catatan = (val || '').trim() || null;
              }, true);
            },
          });
        }}
        onEditLinkNote={(linkId) => {
          const l = items.links.find((x) => x.id === linkId);
          if (!l) return;
          setDialog({
            type: 'prompt',
            title: 'Label kabel jumper / precon',
            message: 'Masukkan nama kabel (mis. Precon 50 m, Dropcore 2C).',
            defaultValue: l.nama || 'Kabel precon',
            confirmLabel: 'Simpan',
            onConfirm: (val) => {
              commit((d) => {
                const link = d.links.find((x) => x.id === linkId);
                if (link) link.nama = (val || '').trim() || null;
              }, true);
            },
          });
        }}
      />

      <CreateJoinBoxModal
        items={items}
        parentFeederId={createJoinParentId}
        onClose={() => setCreateJoinParentId(null)}
        onCreate={handleCreateJoinBranch}
      />

      <JoinBoxModal
        items={items}
        feederId={joinBoxFeederId}
        onClose={() => setJoinBoxFeederId(null)}
        onMapCore={(fid, childCoreId, parentCoreId) => {
          const targetBranch = feederById(items, fid);
          if (targetBranch && targetBranch.indukId !== null && parentCoreId !== null) {
            const usedBySiblings = usedParentCoresByOtherBranches(items, targetBranch.indukId, fid);
            const conflict = usedBySiblings.get(parentCoreId);
            if (conflict) {
              notify(`Core induk ini sudah dipakai di cabang "${conflict}".`, 'warn');
              return;
            }
          }
          commit((d) => {
            const f = d.feeders.find((x) => x.id === fid);
            if (!f || f.indukId === null) return;
            const usedBySiblings = usedParentCoresByOtherBranches(d, f.indukId, f.id);
            if (parentCoreId !== null && usedBySiblings.has(parentCoreId)) return;
            f.peta = f.peta.filter((m) => m.a !== childCoreId);
            if (parentCoreId !== null) f.peta.push({ i: parentCoreId, a: childCoreId });
          }, true);
        }}
        onStraightMap={(fid) => {
          commit((d) => {
            const f = d.feeders.find((x) => x.id === fid);
            if (!f || f.indukId === null) return;
            const usedBySiblings = usedParentCoresByOtherBranches(d, f.indukId, f.id);
            const availableCi = d.cables.filter(
              (c) =>
                tubeFeeder(d, f.indukId!).some((t) => t.id === c.tubeId) &&
                !usedBySiblings.has(c.id)
            );
            const ca = d.cables.filter((c) =>
              tubeFeeder(d, f.id).some((t) => t.id === c.tubeId)
            );
            f.peta = ca
              .map((c, i) => (availableCi[i] ? { i: availableCi[i].id, a: c.id } : null))
              .filter((x): x is { i: number; a: number } => Boolean(x));
          }, true);
        }}
        onOpenBranch={(fid) => {
          setJoinBoxFeederId(null);
          openFeederDetail(fid);
        }}
      />

      <ClosureModal
        items={items}
        boxId={closureBoxId}
        onClose={() => setClosureBoxId(null)}
      />

      <AppDialog dialog={dialog} onClose={() => setDialog(null)} />
      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
