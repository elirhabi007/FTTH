import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  FoldVertical,
  UnfoldVertical,
  MoreHorizontal,
  Trash2,
  Maximize2,
  Plus,
  X,
} from 'lucide-react';
import { FtthItems, OdpBox } from '../types/ftth';
import {
  boxFeeder,
  boxTampil,
  feederById,
  feederLolos,
  feederOfTube,
  rantaiTeks,
  spliceCount,
  tahapDari,
  tubeFeeder,
  warnaRasio,
} from '../core/ftthLogic';

interface SidePanelProps {
  items: FtthItems;
  open: boolean;
  fokusCore: number | null;
  fokusBox: number | null;
  fokusBoxCores: Set<number>;
  onCloseMobile: () => void;
  onSelectFeeder: (id: number | null) => void;
  onToggleAllTubes: (fold: boolean) => void;
  onToggleTube: (tubeId: number, field: 'lipat' | 'sembunyi') => void;
  onDeleteTube: (tubeId: number) => void;
  onToggleFeeder: (feederId: number, field: 'lipat' | 'sembunyi') => void;
  onRenameFeeder: (feederId: number) => void;
  onDeleteFeeder: (feederId: number) => void;
  onAddFeeder: (coreCount: number) => void;
  onAddTubeToFeeder: (feederId: number, coreCount: number) => void;
  onAddBranch: (parentFeederId: number) => void;
  onOpenJoinMapping: (feederId: number) => void;
  onEditJoinDistance: (feederId: number) => void;
  onDetachBranch: (feederId: number) => void;
  onFocusCore: (cableId: number) => void;
  onClearFocus: () => void;
  onJumpOdp: (boxId: number) => void;
  onFitAll: () => void;
}

export const SidePanel: React.FC<SidePanelProps> = ({
  items,
  open,
  fokusCore,
  fokusBox,
  fokusBoxCores,
  onCloseMobile,
  onSelectFeeder,
  onToggleAllTubes,
  onToggleTube,
  onDeleteTube,
  onToggleFeeder,
  onRenameFeeder,
  onDeleteFeeder,
  onAddFeeder,
  onAddTubeToFeeder,
  onAddBranch,
  onOpenJoinMapping,
  onEditJoinDistance,
  onDetachBranch,
  onFocusCore,
  onClearFocus,
  onJumpOdp,
  onFitAll,
}) => {
  const [tab, setTab] = useState<'core' | 'odp'>('core');
  const [coreSearch, setCoreSearch] = useState('');
  const [newCoreCount, setNewCoreCount] = useState(12);
  const [odpSearch, setOdpSearch] = useState('');
  const [odpFeederFilter, setOdpFeederFilter] = useState<string>('');
  const [menuFeederId, setMenuFeederId] = useState<number | null>(null);

  if (!open) return null;

  const q = coreSearch.trim().toLowerCase();
  const visibleFeeders = items.feeders.filter((f) => feederLolos(items, f));
  const focusedBoxObj = fokusBox !== null ? items.boxes.find((b) => b.id === fokusBox) : null;
  const focusedCoreObj = fokusCore !== null ? items.cables.find((c) => c.id === fokusCore) : null;

  const matchedOdps = items.boxes
    .map((b, i) => ({ b, i }))
    .filter(({ b, i }) => {
      if (odpFeederFilter !== '') {
        if (odpFeederFilter === '-') {
          if (feederById(items, b.feederId)) return false;
        } else if (String(b.feederId) !== odpFeederFilter) {
          return false;
        }
      } else if (!boxTampil(items, b)) {
        return false;
      }
      const oq = odpSearch.trim().toLowerCase();
      if (!oq) return true;
      return (
        (b.nama || '').toLowerCase().includes(oq) ||
        (b.alamat || '').toLowerCase().includes(oq) ||
        String(i + 1) === oq
      );
    });

  const renderFeederMenu = (feederId: number) => {
    const f = feederById(items, feederId);
    if (!f) return null;
    const isBranch = f.indukId !== null && f.indukId !== undefined;
    return (
      <div
        role="menu"
        aria-label={`Tindakan ${f.nama}`}
        className="mt-1.5 rounded-lg border border-line2 bg-ink p-1.5 text-[12px]"
      >
        <button
          type="button"
          onClick={() => {
            onSelectFeeder(items.feederAktif === f.id ? null : f.id);
            setMenuFeederId(null);
          }}
          className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-txt hover:bg-raise"
        >
          <span>{items.feederAktif === f.id ? 'Tampilkan semua feeder' : 'Saring feeder ini saja'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onRenameFeeder(f.id);
            setMenuFeederId(null);
          }}
          className="flex w-full items-center rounded-md px-2.5 py-1.5 text-left text-txt hover:bg-raise"
        >
          Ganti nama
        </button>
        <button
          type="button"
          onClick={() => {
            onAddTubeToFeeder(f.id, newCoreCount);
            setMenuFeederId(null);
          }}
          className="flex w-full items-center rounded-md px-2.5 py-1.5 text-left text-txt hover:bg-raise"
        >
          Tambah tube ({newCoreCount} core)
        </button>
        <button
          type="button"
          onClick={() => {
            onAddBranch(f.id);
            setMenuFeederId(null);
          }}
          className="flex w-full items-center rounded-md px-2.5 py-1.5 text-left text-txt hover:bg-raise"
        >
          Buat join box / cabang
        </button>
        {isBranch && (
          <>
            <div className="my-1 border-t border-line" />
            <button
              type="button"
              onClick={() => {
                onOpenJoinMapping(f.id);
                setMenuFeederId(null);
              }}
              className="flex w-full items-center rounded-md px-2.5 py-1.5 text-left text-txt hover:bg-raise"
            >
              Pemetaan core join box
            </button>
            <button
              type="button"
              onClick={() => {
                onEditJoinDistance(f.id);
                setMenuFeederId(null);
              }}
              className="flex w-full items-center rounded-md px-2.5 py-1.5 text-left text-txt hover:bg-raise"
            >
              Ubah jarak join box
            </button>
            <button
              type="button"
              onClick={() => {
                onDetachBranch(f.id);
                setMenuFeederId(null);
              }}
              className="flex w-full items-center rounded-md px-2.5 py-1.5 text-left text-txt hover:bg-raise"
            >
              Lepas dari induk
            </button>
          </>
        )}
        <div className="my-1 border-t border-line" />
        <button
          type="button"
          onClick={() => {
            onToggleFeeder(f.id, 'lipat');
            setMenuFeederId(null);
          }}
          className="flex w-full items-center rounded-md px-2.5 py-1.5 text-left text-txt hover:bg-raise"
        >
          {f.lipat ? 'Buka isi feeder' : 'Lipat jadi satu garis'}
        </button>
        <button
          type="button"
          onClick={() => {
            onToggleFeeder(f.id, 'sembunyi');
            setMenuFeederId(null);
          }}
          className="flex w-full items-center rounded-md px-2.5 py-1.5 text-left text-txt hover:bg-raise"
        >
          {f.sembunyi ? 'Tampilkan di kanvas' : 'Sembunyikan dari kanvas'}
        </button>
        <div className="my-1 border-t border-line" />
        <button
          type="button"
          onClick={() => {
            onDeleteFeeder(f.id);
            setMenuFeederId(null);
          }}
          className="flex w-full items-center rounded-md px-2.5 py-1.5 text-left text-merah hover:bg-merah hover:text-white"
        >
          Hapus feeder
        </button>
      </div>
    );
  };

  return (
    <aside
      aria-label="Daftar feeder dan ODP"
      className="flex h-full w-[268px] shrink-0 flex-col border-r border-line bg-panel"
    >
      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-line px-2.5 pt-2">
        <button
          type="button"
          onClick={() => setTab('core')}
          className={`flex-1 whitespace-nowrap rounded-t-md border-b-2 py-2 text-[12px] font-semibold transition-colors ${
            tab === 'core'
              ? 'border-biru bg-raise text-txt'
              : 'border-transparent text-muted hover:text-txt'
          }`}
        >
          Core
        </button>
        <button
          type="button"
          onClick={() => setTab('odp')}
          className={`flex-1 whitespace-nowrap rounded-t-md border-b-2 py-2 text-[12px] font-semibold transition-colors ${
            tab === 'odp'
              ? 'border-biru bg-raise text-txt'
              : 'border-transparent text-muted hover:text-txt'
          }`}
        >
          ODP ({items.boxes.length})
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Tutup panel samping"
          className="mb-1 ml-1 grid h-7 w-7 place-items-center rounded text-muted hover:bg-raise hover:text-txt md:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {tab === 'core' ? (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex items-center gap-2 border-b border-line px-3 py-2">
            <span className="flex-1 text-[11px] font-medium text-dim">
              Feeder · Tube · Core
            </span>
            <button
              type="button"
              onClick={() => onToggleAllTubes(true)}
              aria-label="Lipat semua tube"
              title="Lipat semua tube"
              className="grid h-6 w-6 place-items-center rounded bg-raise text-muted hover:bg-raise2 hover:text-txt"
            >
              <FoldVertical className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onToggleAllTubes(false)}
              aria-label="Buka semua tube"
              title="Buka semua tube"
              className="grid h-6 w-6 place-items-center rounded bg-raise text-muted hover:bg-raise2 hover:text-txt"
            >
              <UnfoldVertical className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="px-2.5 pt-2">
            <input
              type="search"
              value={coreSearch}
              onChange={(e) => setCoreSearch(e.target.value)}
              placeholder="Cari core (biru, 2, tube 1)…"
              aria-label="Cari core"
              className="w-full rounded-md border border-line bg-ink px-2.5 py-1.5 text-[12px] text-txt placeholder:text-dim"
            />
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-2.5 py-2.5">
            {/* Feeder filter bar */}
            {items.feeders.length > 0 && (
              <div className="mb-2.5 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => onSelectFeeder(null)}
                  className={`whitespace-nowrap rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                    items.feederAktif === null
                      ? 'border-biru bg-biru text-white'
                      : 'border-line bg-ink text-muted hover:border-line2 hover:text-txt'
                  }`}
                >
                  Semua
                </button>
                {items.feeders.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onSelectFeeder(f.id)}
                    className={`flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                      items.feederAktif === f.id
                        ? 'border-biru bg-biru text-white'
                        : 'border-line bg-ink text-muted hover:border-line2 hover:text-txt'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-[2px]"
                      style={{ backgroundColor: f.warna }}
                    />
                    <span className="max-w-[100px] truncate">{f.nama}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Focus banner */}
            {focusedBoxObj && (
              <button
                type="button"
                onClick={onClearFocus}
                className="mb-2.5 flex w-full items-center justify-between gap-2 rounded-md bg-jingga px-2.5 py-2 text-left text-[#1B1005] transition-opacity hover:opacity-90"
              >
                <span className="truncate text-[11.5px] font-semibold">
                  Fokus: {focusedBoxObj.nama || `ODP-${items.boxes.indexOf(focusedBoxObj) + 1}`} (
                  {fokusBoxCores.size} core)
                </span>
                <span className="shrink-0 text-[10px] font-medium underline">Lepas</span>
              </button>
            )}
            {!focusedBoxObj && focusedCoreObj && (
              <button
                type="button"
                onClick={onClearFocus}
                className="mb-2.5 flex w-full items-center justify-between gap-2 rounded-md bg-jingga px-2.5 py-2 text-left text-[#1B1005] transition-opacity hover:opacity-90"
              >
                <span className="flex items-center gap-1.5 truncate text-[11.5px] font-semibold">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-[2px] border border-black/20"
                    style={{ backgroundColor: focusedCoreObj.color }}
                  />
                  Core {focusedCoreObj.coreId}. {focusedCoreObj.nama}
                </span>
                <span className="shrink-0 text-[10px] font-medium underline">Lepas</span>
              </button>
            )}

            {items.feeders.length === 0 ? (
              <p className="px-2 py-6 text-center text-[12px] leading-relaxed text-dim">
                Belum ada feeder. Pilih alat 01 Feeder lalu klik di lembar kerja, atau tekan tombol
                Feeder baru di bawah.
              </p>
            ) : (
              visibleFeeders.map((f) => {
                const tubes = tubeFeeder(items, f.id);
                const cables = items.cables.filter((c) => tubes.some((t) => t.id === c.tubeId));
                const totalSplices = cables.reduce((a, c) => a + spliceCount(items, c.id), 0);
                const isMenuOpen = menuFeederId === f.id;
                return (
                  <div
                    key={f.id}
                    className="mb-2.5 overflow-hidden rounded-lg border border-line bg-ink"
                  >
                    <div className="flex items-center gap-1.5 bg-raise px-2.5 py-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                        style={{ backgroundColor: f.warna }}
                      />
                      <button
                        type="button"
                        onClick={() => onSelectFeeder(f.id)}
                        className="min-w-0 flex-1 truncate text-left font-display text-[13px] font-bold text-txt"
                        title={`Saring ${f.nama}`}
                      >
                        {f.nama}
                      </button>
                      <span className="shrink-0 font-mono text-[10px] tabular-nums text-muted">
                        {cables.length}C · {totalSplices}S
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleFeeder(f.id, 'lipat')}
                        aria-label={f.lipat ? `Buka ${f.nama}` : `Lipat ${f.nama}`}
                        className="grid h-6 w-6 place-items-center rounded text-dim hover:bg-raise2 hover:text-txt"
                      >
                        {f.lipat ? (
                          <ChevronRight className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setMenuFeederId(isMenuOpen ? null : f.id)}
                        aria-label={`Menu tindakan ${f.nama}`}
                        className="grid h-6 w-6 place-items-center rounded text-dim hover:bg-raise2 hover:text-txt"
                      >
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {isMenuOpen && <div className="px-1.5 pb-1.5">{renderFeederMenu(f.id)}</div>}

                    {!f.lipat && !f.sembunyi && (
                      <div className="space-y-1.5 p-1.5">
                        {tubes.length === 0 ? (
                          <p className="py-2 text-center text-[11px] text-dim">Belum ada tube.</p>
                        ) : (
                          tubes.map((t) => {
                            const isi = items.cables.filter((c) => c.tubeId === t.id);
                            const matched = q
                              ? isi.filter(
                                  (c) =>
                                    c.nama.toLowerCase().includes(q) ||
                                    String(c.coreId) === q ||
                                    t.nama.toLowerCase().includes(q)
                                )
                              : isi;
                            if (q && matched.length === 0) return null;
                            const tSplices = isi.reduce((a, c) => a + spliceCount(items, c.id), 0);
                            return (
                              <div
                                key={t.id}
                                className="overflow-hidden rounded-md border border-line bg-panel"
                              >
                                <div className="flex items-center gap-1.5 bg-raise/70 px-2 py-1.5">
                                  <span
                                    className="h-2.5 w-2.5 shrink-0 rounded-[2px] border border-white/25"
                                    style={{ backgroundColor: t.warna }}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => onToggleTube(t.id, 'lipat')}
                                    className="min-w-0 flex-1 truncate text-left text-[11.5px] font-medium text-txt"
                                  >
                                    {t.nama}
                                  </button>
                                  <span className="shrink-0 font-mono text-[9.5px] tabular-nums text-dim">
                                    {isi.length}C · {tSplices}S
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onToggleTube(t.id, 'sembunyi')}
                                    aria-label={t.sembunyi ? `Tampilkan ${t.nama}` : `Sembunyikan ${t.nama}`}
                                    className="grid h-5 w-5 place-items-center rounded text-dim hover:bg-line hover:text-txt"
                                  >
                                    {t.sembunyi ? (
                                      <EyeOff className="h-3 w-3" />
                                    ) : (
                                      <Eye className="h-3 w-3" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onDeleteTube(t.id)}
                                    aria-label={`Hapus ${t.nama}`}
                                    className="grid h-5 w-5 place-items-center rounded text-dim hover:bg-merah hover:text-white"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                                {!t.lipat && !t.sembunyi && (
                                  <div className="p-1">
                                    {matched.map((c) => {
                                      const n = spliceCount(items, c.id);
                                      const isFocused = fokusCore === c.id;
                                      return (
                                        <button
                                          key={c.id}
                                          type="button"
                                          onClick={() => onFocusCore(c.id)}
                                          className={`flex w-full items-center gap-2 rounded px-2 py-1 text-left transition-colors ${
                                            isFocused
                                              ? 'bg-biru text-white'
                                              : 'text-txt hover:bg-raise'
                                          }`}
                                        >
                                          <span
                                            className="h-2.5 w-2.5 shrink-0 rounded-[2px] border border-white/25"
                                            style={{ backgroundColor: c.color }}
                                          />
                                          <span className="min-w-0 flex-1 truncate text-[11px]">
                                            {c.coreId}. {c.nama}
                                          </span>
                                          <span
                                            className={`shrink-0 font-mono text-[9.5px] tabular-nums ${
                                              isFocused ? 'text-white/80' : 'text-dim'
                                            }`}
                                          >
                                            {n > 0 ? `${n} splice` : '—'}
                                          </span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="flex items-center gap-2 border-t border-line p-2.5">
            <select
              value={newCoreCount}
              onChange={(e) => setNewCoreCount(Number(e.target.value))}
              aria-label="Jumlah core per tube baru"
              className="w-[64px] rounded-md border border-line bg-ink px-2 py-1.5 font-mono text-[12px] text-txt"
            >
              {[2, 4, 6, 8, 12].map((n) => (
                <option key={n} value={n}>
                  {n}C
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => onAddFeeder(newCoreCount)}
              className="flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-hijau px-3 py-1.5 text-[12px] font-semibold text-[#04150F] transition-opacity hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" />
              Feeder baru
            </button>
          </div>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="space-y-2 border-b border-line p-2.5">
            <select
              value={odpFeederFilter}
              onChange={(e) => setOdpFeederFilter(e.target.value)}
              aria-label="Saring ODP menurut feeder"
              className="w-full rounded-md border border-line bg-ink px-2.5 py-1.5 text-[12px] text-txt"
            >
              <option value="">Semua feeder</option>
              {items.feeders.map((f) => (
                <option key={f.id} value={String(f.id)}>
                  {f.nama}
                </option>
              ))}
              <option value="-">Tanpa feeder</option>
            </select>
            <input
              type="search"
              value={odpSearch}
              onChange={(e) => setOdpSearch(e.target.value)}
              placeholder="Cari ODP (nama, alamat, nomor)…"
              aria-label="Cari ODP"
              className="w-full rounded-md border border-line bg-ink px-2.5 py-1.5 text-[12px] text-txt placeholder:text-dim"
            />
          </div>

          <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-2.5">
            {items.boxes.length === 0 ? (
              <p className="py-6 text-center text-[12px] text-dim">
                Belum ada splitter di jalur.
              </p>
            ) : matchedOdps.length === 0 ? (
              <p className="py-6 text-center text-[12px] text-dim">
                Tidak ada ODP yang cocok.
              </p>
            ) : (
              matchedOdps.map(({ b, i }: { b: OdpBox; i: number }) => {
                const usedOut =
                  items.connectors.filter((c) => c.boxId === b.id && c.portType === 'out').length +
                  items.links.filter(
                    (l) =>
                      (l.aBoxId === b.id && l.aType === 'out') ||
                      (l.bBoxId === b.id && l.bType === 'out')
                  ).length;
                const incoming = items.connectors.find(
                  (c) => c.boxId === b.id && c.portType === 'in'
                );
                const cable = incoming
                  ? items.cables.find((c) => c.id === incoming.cableId)
                  : undefined;
                const fd = feederById(items, b.feederId) || feederOfTube(items, cable ? items.tubes.find((t) => t.id === cable.tubeId) : null);
                const orderNo = boxFeeder(items, b.feederId).indexOf(b) + 1;
                const isSelected = fokusBox === b.id;

                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => onJumpOdp(b.id)}
                    className={`flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                      isSelected
                        ? 'border-jingga bg-jingga/12'
                        : 'border-line bg-ink hover:bg-raise'
                    }`}
                  >
                    <span className="w-5 shrink-0 font-mono text-[10px] tabular-nums text-dim">
                      {String(orderNo > 0 ? orderNo : i + 1).padStart(2, '0')}
                    </span>
                    <span
                      className="h-6 w-1 shrink-0 rounded-full"
                      style={{ backgroundColor: warnaRasio(tahapDari(b)[0].r).isi }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] font-semibold text-txt">
                        {b.nama || `ODP-${i + 1}`}
                      </span>
                      <span className="block truncate font-mono text-[9.5px] text-dim">
                        {fd ? `${fd.nama} · ` : ''}
                        {rantaiTeks(b)}
                        {cable ? ` · core ${cable.coreId}` : ' · belum splice'}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-[10px] tabular-nums text-muted">
                      {usedOut}/{b.numOutputs}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-between border-t border-line px-3 py-2">
            <span className="font-mono text-[10.5px] tabular-nums text-dim">
              {matchedOdps.length} dari {items.boxes.length} ODP
            </span>
            <button
              type="button"
              onClick={onFitAll}
              aria-label="Muat seluruh jalur"
              className="grid h-7 w-7 place-items-center rounded bg-raise text-muted hover:bg-raise2 hover:text-txt"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
