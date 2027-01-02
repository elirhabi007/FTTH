import React, { useEffect, useRef, useState } from 'react';
import { X, Download, Upload, Plus, Trash2, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import {
  CORE_COLORS,
  FEEDER_WARNA,
  FtthItems,
  OdpBox,
  OpticalConfig,
  SavedProjectMeta,
  ToastMessage,
} from '../types/ftth';
import {
  JENIS_RUGI_LABEL,
  anakFeeder,
  dayaODP,
  feederById,
  feederOfTube,
  fmtDb,
  generateClosureDiagram,
  getOptConfig,
  jalurSuplai,
  jalurTurunan,
  labelPort,
  mutuDaya,
  noODP,
  rantaiTeks,
  rasioPortTahap,
  rugiSplitter,
  tahapDari,
  tubeFeeder,
  tubeOf,
  uraiKoordinat,
  usedParentCoresByOtherBranches,
  warnaPort,
  warnaRasio,
} from '../core/ftthLogic';
import { triggerDownload } from '../core/storage';

/* ==================== MODAL SHELL ==================== */

const ModalShell: React.FC<{
  title: string;
  subtitle?: string;
  maxWidth?: string;
  backdropClassName?: string;
  panelClassName?: string;
  bodyClassName?: string;
  headerActions?: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
}> = ({
  title,
  subtitle,
  maxWidth = 'max-w-2xl',
  backdropClassName = 'p-4',
  panelClassName = 'max-h-[88vh]',
  bodyClassName = 'overflow-y-auto',
  headerActions,
  onClose,
  children,
}) => (
  <div
    role="dialog"
    aria-modal="true"
    aria-label={title}
    onClick={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}
    className={`fixed inset-0 z-[80] flex items-center justify-center bg-black/70 ${backdropClassName}`}
  >
    <div
      className={`flex w-full flex-col overflow-hidden rounded-xl border border-line2 bg-panel shadow-2xl ${panelClassName} ${maxWidth}`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-line bg-raise px-4 py-2.5">
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-[16px] font-bold text-txt">{title}</h2>
          {subtitle && <p className="truncate font-mono text-[10.5px] text-dim">{subtitle}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {headerActions}
          <button
            type="button"
            onClick={onClose}
            aria-label={`Tutup ${title}`}
            className="grid h-8 w-8 place-items-center rounded-md bg-panel text-muted hover:bg-merah hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className={`min-h-0 flex-1 ${bodyClassName}`}>{children}</div>
    </div>
  </div>
);

/* ==================== PROJECTS MODAL ==================== */

export const ProjectsModal: React.FC<{
  open: boolean;
  projects: SavedProjectMeta[];
  activeId: string | null;
  serverDataDir?: string;
  serverReady?: boolean;
  loading?: boolean;
  onClose: () => void;
  onOpenProject: (p: SavedProjectMeta) => void;
  onDownloadProject: (p: SavedProjectMeta) => void;
  onDeleteProject: (p: SavedProjectMeta) => void;
  onNewProject: () => void;
  onLoadDemo: () => void;
  onDownloadJson: () => void;
  onUploadJson: (content: string, filename: string) => void;
  onTryNativeOpen?: () => Promise<boolean>;
}> = ({
  open,
  projects,
  activeId,
  serverDataDir = 'data/projects',
  serverReady = false,
  loading = false,
  onClose,
  onOpenProject,
  onDownloadProject,
  onDeleteProject,
  onNewProject,
  onLoadDemo,
  onDownloadJson,
  onUploadJson,
  onTryNativeOpen,
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onUploadJson(String(reader.result || ''), file.name);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleOpenClick = async () => {
    if (onTryNativeOpen) {
      const handled = await onTryNativeOpen();
      if (handled) return;
    }
    fileInputRef.current?.click();
  };

  return (
    <ModalShell
      title="Proyek di Server"
      subtitle={
        serverReady
          ? `Semua konfigurasi disimpan di folder server (${serverDataDir})`
          : 'Mode cadangan memori · server penyimpanan belum terhubung'
      }
      maxWidth="max-w-2xl"
      onClose={onClose}
    >
      <div className="space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onNewProject}
            className="flex items-center gap-1 whitespace-nowrap rounded-md bg-hijau px-3 py-1.5 text-[11.5px] font-semibold text-[#04150F] hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            Proyek baru
          </button>
          <button
            type="button"
            onClick={onLoadDemo}
            className="whitespace-nowrap rounded-md bg-raise px-3 py-1.5 text-[11.5px] font-medium text-txt hover:bg-raise2"
          >
            Muat contoh
          </button>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onDownloadJson}
              className="flex items-center gap-1 whitespace-nowrap rounded-md bg-raise px-3 py-1.5 text-[11.5px] font-medium text-txt hover:bg-raise2"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh cadangan
            </button>
            <button
              type="button"
              onClick={() => void handleOpenClick()}
              className="flex items-center gap-1 whitespace-nowrap rounded-md bg-biru px-3 py-1.5 text-[11.5px] font-medium text-white hover:opacity-90"
            >
              <Upload className="h-3.5 w-3.5" />
              Impor JSON
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFile}
            className="hidden"
          />
        </div>
        <p className="rounded-lg border border-line bg-ink/70 px-3 py-2 text-[11.5px] leading-relaxed text-muted">
          Klik <strong className="text-txt">Simpan</strong> untuk menyimpan langsung sebagai file{' '}
          <span className="font-mono text-txt">.json</span> di folder server{' '}
          <span className="font-mono text-txt">{serverDataDir}</span>. Gunakan{' '}
          <strong className="text-txt">Impor JSON</strong> untuk mengunggah file lama ke server, atau{' '}
          <strong className="text-txt">Unduh cadangan</strong> untuk salinan di komputer Anda.
        </p>
        {loading ? (
          <p className="py-8 text-center text-[12.5px] text-dim">
            Memuat daftar konfigurasi dari server...
          </p>
        ) : projects.length === 0 ? (
          <p className="py-8 text-center text-[12.5px] text-dim">
            Belum ada file konfigurasi di server. Klik <strong className="text-txt">Proyek baru</strong>{' '}
            atau <strong className="text-txt">Impor JSON</strong> untuk menambahkan.
          </p>
        ) : (
          projects.map((p) => (
            <div
              key={p.id}
              className={`flex items-center gap-2.5 rounded-lg border p-3 ${
                activeId === p.id ? 'border-biru bg-raise/45' : 'border-line bg-ink'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-[13px] font-semibold text-txt">{p.nama}</span>
                  {activeId === p.id && (
                    <span className="shrink-0 rounded bg-biru/20 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-[#7ab0ff]">
                      AKTIF
                    </span>
                  )}
                </div>
                <div className="mt-0.5 truncate font-mono text-[10px] text-dim">
                  {p.file ? `${p.file} · ` : ''}
                  {p.ringkas} · {p.diubah} · {(p.ukuran / 1024).toFixed(1)} KB
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenProject(p)}
                className="rounded-md bg-raise px-3 py-1.5 text-[11.5px] font-medium text-txt hover:bg-biru hover:text-white"
              >
                Buka
              </button>
              <button
                type="button"
                onClick={() => onDownloadProject(p)}
                aria-label={`Unduh JSON ${p.nama}`}
                title={`Unduh salinan ${p.file || `${p.nama}.json`}`}
                className="grid h-8 w-8 place-items-center rounded-md bg-raise text-muted hover:bg-raise2 hover:text-txt"
              >
                <Download className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteProject(p)}
                aria-label={`Hapus file ${p.nama} dari server`}
                title="Hapus file dari server"
                className="grid h-8 w-8 place-items-center rounded-md bg-raise text-muted hover:bg-merah hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </ModalShell>
  );
};

/* ==================== POWER BUDGET MODAL ==================== */

export const PowerBudgetModal: React.FC<{
  open: boolean;
  items: FtthItems;
  onClose: () => void;
  onApply: (opt: OpticalConfig) => void;
  onOpenOdpInfo: (boxId: number) => void;
}> = ({ open, items, onClose, onApply, onOpenOdpInfo }) => {
  const [form, setForm] = useState<OpticalConfig>(() => getOptConfig(items));

  useEffect(() => {
    if (open) setForm(getOptConfig(items));
  }, [open, items]);

  if (!open) return null;

  const setNum = (k: keyof OpticalConfig, raw: string) => {
    const v = parseFloat(raw);
    if (Number.isFinite(v)) setForm((f) => ({ ...f, [k]: v }));
  };

  return (
    <ModalShell
      title="Anggaran daya optik"
      subtitle="Daya tiap ODP dihitung dari port OLT sampai port keluaran splitter"
      maxWidth="max-w-3xl"
      onClose={onClose}
    >
      <div className="border-b border-line p-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { k: 'serat' as const, label: 'Redaman serat (dB/km)', step: 0.01 },
            { k: 'splice' as const, label: 'Rugi splice (dB)', step: 0.01 },
            { k: 'konektor' as const, label: 'Rugi konektor (dB)', step: 0.05 },
            { k: 'konOlt' as const, label: 'Konektor sisi OLT', step: 1 },
            { k: 'jarakOlt' as const, label: 'Jarak OLT→pangkal (m)', step: 10 },
            { k: 'cadangan' as const, label: 'Cadangan / margin (dB)', step: 0.5 },
            { k: 'batasBaik' as const, label: 'Batas baik (dBm)', step: 0.5 },
            { k: 'batasKritis' as const, label: 'Batas kritis (dBm)', step: 0.5 },
          ].map((f) => (
            <label key={f.k} className="block">
              <span className="mb-1 block text-[10.5px] text-dim">{f.label}</span>
              <input
                type="number"
                step={f.step}
                value={form[f.k]}
                onChange={(e) => setNum(f.k, e.target.value)}
                className="w-full rounded-md border border-line bg-ink px-2.5 py-1.5 font-mono text-[12px] tabular-nums text-txt"
              />
            </label>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-xl text-[11px] leading-relaxed text-dim">
            Bawaan: serat 0,35 dB/km (1310 nm), splice fusi 0,1 dB, konektor SC-APC 0,5 dB. Daya
            awal diambil dari port PON pada tampilan Manajemen OLT.
          </p>
          <button
            type="button"
            onClick={() => onApply(form)}
            className="whitespace-nowrap rounded-md bg-biru px-4 py-1.5 text-[12px] font-semibold text-white hover:opacity-90"
          >
            Terapkan
          </button>
        </div>
      </div>

      <div className="overflow-x-auto p-4">
        {items.boxes.length === 0 ? (
          <p className="py-6 text-center text-[12px] text-dim">Belum ada ODP.</p>
        ) : (
          <table className="w-full border-collapse text-left text-[12px]">
            <thead>
              <tr className="border-b border-line text-[10.5px] font-medium text-dim">
                <th className="px-3 py-2">ODP</th>
                <th className="px-3 py-2 text-right">Jarak</th>
                <th className="px-3 py-2 text-right">Masuk</th>
                <th className="px-3 py-2">Daya keluaran</th>
                <th className="px-3 py-2">Mutu</th>
                <th className="px-3 py-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.boxes.map((b) => {
                const d = dayaODP(items, b);
                if (!d.ok) {
                  return (
                    <tr key={b.id} className="border-t border-line">
                      <td className="px-3 py-2.5 font-semibold text-txt">{noODP(items, b)}</td>
                      <td colSpan={5} className="px-3 py-2.5 text-[11px] text-dim">
                        {d.alasan}
                      </td>
                    </tr>
                  );
                }
                const m = mutuDaya(items, d.dayaMin);
                const stageMap = new Map<number, { r: number | null; daya: number }>();
                d.port.forEach((p) => {
                  if (p.daya !== null && !stageMap.has(p.tahap)) {
                    stageMap.set(p.tahap, { r: p.r, daya: p.daya });
                  }
                });
                return (
                  <tr key={b.id} className="border-t border-line hover:bg-raise/30">
                    <td className="px-3 py-2.5 font-semibold text-txt">{noODP(items, b)}</td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-muted">
                      {Math.round(d.jarak).toLocaleString('id-ID')} m
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-muted">
                      {fmtDb(d.dayaMasuk)} dBm
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex flex-wrap gap-2 font-mono text-[11px] tabular-nums">
                        {[...stageMap.entries()].map(([ti, g]) => (
                          <span key={ti} className="inline-flex items-center gap-1.5 text-txt">
                            <span
                              className="h-2.5 w-2.5 rounded-[2px]"
                              style={{ backgroundColor: warnaPort(b, ti).isi }}
                            />
                            1:{g.r} {fmtDb(g.daya)} dBm
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] font-semibold" style={{ color: m.warnaHex }}>
                      {m.nama}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenOdpInfo(b.id)}
                        className="rounded bg-raise px-2.5 py-1 text-[11px] text-txt hover:bg-biru hover:text-white"
                      >
                        Rincian
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </ModalShell>
  );
};

/* ==================== ODP INFO MODAL ==================== */

export const OdpInfoModal: React.FC<{
  items: FtthItems;
  boxId: number | null;
  onClose: () => void;
  onSelectBox: (boxId: number) => void;
  onOpenPowerModal: () => void;
  onEditCoreNote: (cableId: number) => void;
  onEditLinkNote: (linkId: number) => void;
}> = ({
  items,
  boxId,
  onClose,
  onSelectBox,
  onOpenPowerModal,
  onEditCoreNote,
  onEditLinkNote,
}) => {
  const box = boxId !== null ? items.boxes.find((b) => b.id === boxId) : null;
  if (!box) return null;

  const fd = feederById(items, box.feederId);
  const dy = dayaODP(items, box);
  const jalur = jalurSuplai(items, box);
  const turun = jalurTurunan(items, box);
  const usedCableIds = [
    ...new Set(items.connectors.filter((c) => c.boxId === box.id).map((c) => c.cableId)),
  ];
  const usedCables = usedCableIds
    .map((id) => items.cables.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <ModalShell
      title={noODP(items, box)}
      subtitle={`${fd ? `${fd.nama} · ` : ''}${rantaiTeks(box)} · ${box.numOutputs} port${box.alamat ? ` · ${box.alamat}` : ''}`}
      maxWidth="max-w-2xl"
      onClose={onClose}
    >
      <div className="space-y-5 p-4">
        {/* Power summary */}
        {dy.ok ? (
          <div className="space-y-3 rounded-xl border border-line bg-ink p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <div className="text-[10.5px] text-dim">Daya masuk ODP</div>
                <div className="font-mono text-xl font-bold tabular-nums text-txt">
                  {fmtDb(dy.dayaMasuk)} <span className="text-[11px] font-normal text-muted">dBm</span>
                </div>
              </div>
              {dy.tahapMasuk && (
                <>
                  <div className="font-mono text-[11px] text-jingga">
                    −{rugiSplitter(dy.tahapMasuk).toFixed(1)} dB
                    <div className="text-[10px] text-dim">splitter 1:{dy.tahapMasuk}</div>
                  </div>
                  <div>
                    <div className="text-[10.5px] text-dim">Daya keluaran terendah</div>
                    <div
                      className="font-mono text-xl font-bold tabular-nums"
                      style={{ color: mutuDaya(items, dy.dayaMin).warnaHex }}
                    >
                      {fmtDb(dy.dayaMin)} <span className="text-[11px] font-normal text-muted">dBm</span>
                    </div>
                  </div>
                </>
              )}
              <div
                className="ml-auto rounded-md px-3 py-1 font-mono text-[11px] font-bold text-[#08110C]"
                style={{ backgroundColor: mutuDaya(items, dy.dayaMin).warnaHex }}
              >
                {mutuDaya(items, dy.dayaMin).nama}
              </div>
            </div>

            {dy.port.length > 0 && (
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                {dy.port.map((p) => {
                  const mt = p.daya !== null ? mutuDaya(items, p.daya) : null;
                  return (
                    <div
                      key={p.label}
                      className="rounded border border-line bg-panel px-2 py-1.5 text-center"
                    >
                      <div className="font-mono text-[9.5px] text-dim">{p.label}</div>
                      <div
                        className="font-mono text-[11.5px] font-bold tabular-nums"
                        style={{ color: mt ? mt.warnaHex : undefined }}
                      >
                        {p.daya !== null ? fmtDb(p.daya) : '—'}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <details className="text-[11.5px]">
              <summary className="cursor-pointer font-mono text-[10.5px] text-dim hover:text-txt">
                Rincian perhitungan ({Math.round(dy.jarak).toLocaleString('id-ID')} m · total rugi{' '}
                {fmtDb(dy.rugiTotal)} dB)
              </summary>
              <table className="mt-2 w-full border-collapse">
                <tbody>
                  {dy.rinciKeluar.map((r, i) => (
                    <tr key={i} className="border-t border-line">
                      <td className="py-1.5 text-muted">{r.label}</td>
                      <td
                        className={`py-1.5 text-right font-mono tabular-nums ${
                          r.nilai >= 0 ? 'text-hijau' : 'text-txt'
                        }`}
                      >
                        {fmtDb(r.nilai)} {r.jenis === 'awal' ? 'dBm' : 'dB'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-2 flex flex-wrap gap-3 font-mono text-[10.5px] text-muted">
                {Object.entries(dy.rekap).map(([k, v]) => (
                  <span key={k}>
                    {JENIS_RUGI_LABEL[k] || k}: {fmtDb(v)} dB
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={onOpenPowerModal}
                className="mt-2 rounded bg-raise px-2.5 py-1 text-[11px] text-txt hover:bg-raise2"
              >
                Ubah parameter anggaran daya
              </button>
            </details>
          </div>
        ) : (
          <div className="rounded-xl border border-line bg-ink p-3.5 text-[12px] text-muted">
            Daya belum bisa dihitung — {dy.alasan}
          </div>
        )}

        {/* Supply chain */}
        <div>
          <h3 className="mb-2 text-[11px] font-semibold text-dim">Disuplai dari</h3>
          {jalur.length === 0 || jalur[0].jenis === 'putus' ? (
            <p className="text-[12px] text-dim">Port IN belum displice ke core mana pun.</p>
          ) : (
            <div className="space-y-2">
              {jalur.map((step, i) => {
                if (step.jenis === 'pangkal') {
                  return (
                    <div key={i} className="rounded-lg border border-line bg-ink p-3 text-[12px]">
                      <div className="font-semibold text-txt">
                        {noODP(items, step.box)} · port IN
                      </div>
                      <div className="mt-1 text-muted">
                        ↑ Langsung dari pangkal {step.feeder?.nama || 'Feeder'} via Core{' '}
                        {step.kabel.coreId} ({step.kabel.nama})
                      </div>
                    </div>
                  );
                }
                if (step.jenis === 'lompat') {
                  const r = rasioPortTahap(step.asalBox, 'out', step.asalConn.portIdx);
                  return (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-2 rounded-lg border border-line bg-ink p-3 text-[12px]"
                    >
                      <div>
                        <div className="font-semibold text-txt">
                          {noODP(items, step.box)} ← {noODP(items, step.asalBox)} (
                          {labelPort(step.asalBox, 'out', step.asalConn.portIdx)} · 1:{r})
                        </div>
                        <div className="mt-0.5 text-muted">
                          Core {step.kabel.coreId} ({step.kabel.nama})
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectBox(step.asalBox.id)}
                        className="rounded bg-raise px-2.5 py-1 text-[11px] text-txt hover:bg-biru hover:text-white"
                      >
                        Buka
                      </button>
                    </div>
                  );
                }
                if (step.jenis === 'jumper') {
                  return (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-2 rounded-lg border border-line bg-ink p-3 text-[12px]"
                    >
                      <div>
                        <div className="font-semibold text-txt">
                          {noODP(items, step.box)} ←{' '}
                          {step.asalBox ? noODP(items, step.asalBox) : '?'} (via{' '}
                          {step.link.nama || 'kabel precon'})
                        </div>
                        {step.link.catatan && (
                          <div className="mt-0.5 text-[11px] text-dim">{step.link.catatan}</div>
                        )}
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEditLinkNote(step.link.id)}
                          className="rounded bg-raise px-2 py-1 text-[11px] text-txt hover:bg-raise2"
                        >
                          Edit label
                        </button>
                        {step.asalBox && (
                          <button
                            type="button"
                            onClick={() => onSelectBox(step.asalBox!.id)}
                            className="rounded bg-raise px-2.5 py-1 text-[11px] text-txt hover:bg-biru hover:text-white"
                          >
                            Buka
                          </button>
                        )}
                      </div>
                    </div>
                  );
                }
                if (step.jenis === 'buntu') {
                  return (
                    <div
                      key={i}
                      className="rounded-lg border border-merah/50 bg-ink p-3 text-[12px] text-merah"
                    >
                      {step.sebab === 'dipakai-splitter'
                        ? 'Core ini sudah dipakai splitter lain sebagai core distribusi (potongan mati).'
                        : 'Ruas core tidak tersambung ke pemasok mana pun.'}
                    </div>
                  );
                }
                return (
                  <div key={i} className="rounded-lg border border-merah/50 bg-ink p-3 text-[12px] text-merah">
                    Jalur berputar kembali ke {noODP(items, step.box)}.
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Downstream */}
        <div>
          <h3 className="mb-2 text-[11px] font-semibold text-dim">Menyuplai</h3>
          {turun.length === 0 ? (
            <p className="text-[12px] text-dim">Belum ada ODP lain yang disuplai dari sini.</p>
          ) : (
            <div className="space-y-1.5">
              {turun.map((t, i) => {
                const r = rasioPortTahap(box, 'out', t.dariPort);
                return (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-2 rounded-lg border border-line bg-ink px-3 py-2 text-[12px]"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-[2px]"
                        style={{ backgroundColor: warnaRasio(r).isi }}
                      />
                      <span className="font-mono text-[11px] text-muted">
                        {labelPort(box, 'out', t.dariPort)} (1:{r})
                      </span>
                      <span className="text-dim">→</span>
                      <span className="text-muted">
                        {t.link
                          ? t.link.nama || 'Precon'
                          : t.kabel
                            ? `Core ${t.kabel.coreId} ${t.kabel.nama}`
                            : '—'}
                      </span>
                      <span className="text-dim">→</span>
                      <span className="font-semibold text-txt">{noODP(items, t.box)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectBox(t.box.id)}
                      className="rounded bg-raise px-2.5 py-1 text-[11px] text-txt hover:bg-biru hover:text-white"
                    >
                      Buka
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Used cores */}
        <div>
          <h3 className="mb-2 text-[11px] font-semibold text-dim">Core pada ODP ini</h3>
          {usedCables.length === 0 ? (
            <p className="text-[12px] text-dim">Belum ada core tersambung.</p>
          ) : (
            <div className="space-y-1.5">
              {usedCables.map((c) => {
                const t = tubeOf(items, c);
                const f = feederOfTube(items, t);
                return (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-ink px-3 py-2 text-[12px]"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-[3px] border border-white/25"
                        style={{ backgroundColor: c.color }}
                      />
                      <span className="font-semibold text-txt">
                        Core {c.coreId} — {c.nama}
                      </span>
                      <span className="font-mono text-[10px] text-dim">
                        {f?.nama || '—'} · {t?.nama || '—'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEditCoreNote(c.id)}
                      className="rounded bg-raise px-2.5 py-1 text-[11px] text-txt hover:bg-raise2"
                    >
                      {c.catatan ? 'Ubah catatan' : 'Beri catatan'}
                    </button>
                    {c.catatan && (
                      <div className="w-full rounded bg-panel px-2.5 py-1.5 text-[11.5px] text-muted">
                        {c.catatan}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </ModalShell>
  );
};

/* ==================== CREATE JOIN BOX / BRANCH MODAL ==================== */

export const CreateJoinBoxModal: React.FC<{
  items: FtthItems;
  parentFeederId: number | null;
  onClose: () => void;
  onCreate: (payload: {
    parentId: number;
    name: string;
    distance: number;
    coreCount: number;
    color: string;
    mappings: Array<{ childIdx: number; parentCoreId: number }>;
  }) => void;
}> = ({ items, parentFeederId, onClose, onCreate }) => {
  const parent = parentFeederId !== null ? feederById(items, parentFeederId) : null;
  const [name, setName] = useState('');
  const [distance, setDistance] = useState('1000');
  const [coreCount, setCoreCount] = useState(2);
  const [color, setColor] = useState(FEEDER_WARNA[1] || FEEDER_WARNA[0]);
  const [mapState, setMapState] = useState<Array<number | null>>([]);

  useEffect(() => {
    if (!parent) return;
    const parentTubes = tubeFeeder(items, parent.id);
    const parentCores = items.cables.filter((c) => parentTubes.some((t) => t.id === c.tubeId));
    const usedBySiblings = usedParentCoresByOtherBranches(items, parent.id);
    const availableCores = parentCores.filter((c) => !usedBySiblings.has(c.id));
    const branchNo = anakFeeder(items, parent.id).length + 1;
    setName(`${parent.nama} — Cabang ${branchNo}`);
    setDistance('1000');
    const initialCount = 2;
    setCoreCount(initialCount);
    setColor(FEEDER_WARNA[items.feeders.length % FEEDER_WARNA.length] || FEEDER_WARNA[0]);
    setMapState(Array.from({ length: initialCount }, (_, idx) => availableCores[idx]?.id ?? null));
  }, [parent?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!parent) return null;

  const parentTubes = tubeFeeder(items, parent.id);
  const parentCores = items.cables.filter((c) => parentTubes.some((t) => t.id === c.tubeId));
  const usedBySiblings = usedParentCoresByOtherBranches(items, parent.id);
  const availableParentCores = parentCores.filter((c) => !usedBySiblings.has(c.id));
  const multiTube = parentTubes.length > 1;
  const tubeLabelById = new Map(parentTubes.map((t, i) => [t.id, `T${i + 1}`]));

  const changeCoreCount = (next: number) => {
    setCoreCount(next);
    setMapState((prev) => Array.from({ length: next }, (_, idx) => prev[idx] ?? null));
  };

  const applyStraight = () => {
    setMapState(Array.from({ length: coreCount }, (_, idx) => availableParentCores[idx]?.id ?? null));
  };

  const clearMappings = () => {
    setMapState(Array.from({ length: coreCount }, () => null));
  };

  const setRowParent = (childIdx: number, parentCoreId: number | null) => {
    setMapState((prev) => {
      const next = Array.from({ length: coreCount }, (_, i) => prev[i] ?? null);
      next[childIdx] = parentCoreId;
      return next;
    });
  };

  const mappedCount = mapState.slice(0, coreCount).filter((v) => v !== null).length;
  const trimmedName = name.trim();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmedName) return;
    const mappings = mapState
      .slice(0, coreCount)
      .map((parentCoreId, childIdx) =>
        parentCoreId !== null ? { childIdx, parentCoreId } : null
      )
      .filter((x): x is { childIdx: number; parentCoreId: number } => Boolean(x));
    onCreate({
      parentId: parent.id,
      name: trimmedName,
      distance: Math.max(0, Number(distance) || 0),
      coreCount,
      color,
      mappings,
    });
  };

  return (
    <ModalShell
      title={`Buat Join Box / Cabang — ${parent.nama}`}
      subtitle={`Feeder induk tetap lurus (${parentCores.length} core). Pilih jumlah core cabang dan sambungan lintas warna.`}
      maxWidth="max-w-[680px]"
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4 p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-muted">
              Nama cabang / Join Box
            </span>
            <input
              type="text"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Mis. Cabang Timur"
              className="w-full rounded-md border border-line bg-ink px-3 py-2 text-[12.5px] text-txt focus:border-biru focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-muted">
              Jarak JB (m)
            </span>
            <input
              type="number"
              min={0}
              value={distance}
              onChange={(e) => setDistance(e.target.value)}
              className="w-full rounded-md border border-line bg-ink px-3 py-2 text-[12.5px] text-txt focus:border-biru focus:outline-none"
            />
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-muted">
                Jumlah core kabel cabang
              </span>
              <span className="font-mono text-[11px] font-semibold text-biru">
                {coreCount} Core
              </span>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {Array.from({ length: 12 }, (_, i) => i + 1).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  title={`${cnt} Core`}
                  aria-label={`${cnt} Core`}
                  aria-pressed={coreCount === cnt}
                  onClick={() => changeCoreCount(cnt)}
                  className={`whitespace-nowrap rounded-md border px-2 py-1.5 text-[12px] font-semibold tabular-nums transition ${
                    coreCount === cnt
                      ? 'border-biru bg-biru text-white'
                      : 'border-line bg-ink text-txt hover:bg-raise'
                  }`}
                >
                  {cnt}C
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-muted">
              Warna jalur
            </span>
            <div className="grid grid-cols-3 gap-1.5 pt-1">
              {FEEDER_WARNA.slice(0, 8).map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Pilih warna ${hex}`}
                  onClick={() => setColor(hex)}
                  className={`h-6 w-6 rounded-md border-2 transition ${
                    color === hex ? 'scale-110 border-white' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-line bg-ink/70 p-3">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wide text-txt">
                Pemetaan Core (Induk → Cabang)
              </span>
              <span className="ml-2 text-[11px] text-dim">
                {mappedCount}/{coreCount} tersambung · {availableParentCores.length} core induk tersedia
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={applyStraight}
                disabled={availableParentCores.length === 0}
                className="rounded border border-line bg-panel px-2 py-1 text-[11px] font-medium text-txt hover:bg-raise disabled:cursor-not-allowed disabled:opacity-45"
              >
                Sambung lurus
              </button>
              <button
                type="button"
                onClick={clearMappings}
                className="rounded border border-line bg-panel px-2 py-1 text-[11px] font-medium text-muted hover:bg-raise hover:text-txt"
              >
                Kosongkan
              </button>
            </div>
          </div>

          {availableParentCores.length === 0 && (
            <p className="mb-2.5 rounded-md border border-jingga/40 bg-jingga/10 px-2.5 py-1.5 text-[11px] text-jingga">
              Semua core pada {parent.nama} sudah digunakan oleh cabang lain. Kosongkan salah satu pemetaan di cabang lain jika ingin memindahkannya.
            </p>
          )}

          <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1">
            {Array.from({ length: coreCount }, (_, idx) => {
              const cc = CORE_COLORS[idx % CORE_COLORS.length];
              const chosen = mapState[idx] ?? null;
              return (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 rounded-md border border-line bg-panel px-2.5 py-1.5"
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-[3px] border border-white/25"
                    style={{ backgroundColor: cc.hex }}
                  />
                  <span className="min-w-[84px] text-[12px] font-medium text-txt">
                    {idx + 1}. {cc.nama}
                  </span>
                  <span className="font-mono text-[11px] text-dim">←</span>
                  <select
                    value={chosen ?? ''}
                    aria-label={`Sumber core ${idx + 1} cabang baru`}
                    onChange={(e) =>
                      setRowParent(idx, e.target.value === '' ? null : Number(e.target.value))
                    }
                    className="min-w-0 flex-1 rounded border border-line bg-ink px-2 py-1 text-[11.5px] text-txt focus:border-biru focus:outline-none"
                  >
                    <option value="">— tidak disambung —</option>
                    {parentCores.map((ci) => {
                      const usedElsewhereInForm = mapState.some(
                        (v, i) => i < coreCount && i !== idx && v === ci.id
                      );
                      if (usedElsewhereInForm) return null;
                      const usedByBranch = usedBySiblings.get(ci.id);
                      const tPrefix = multiTube ? `${tubeLabelById.get(ci.tubeId) || ''} · ` : '';
                      return (
                        <option key={ci.id} value={ci.id} disabled={Boolean(usedByBranch)}>
                          {tPrefix}Core {ci.coreId}. {ci.nama}
                          {usedByBranch ? ` (dipakai di ${usedByBranch})` : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
          <span className="text-[11px] text-dim">
            {parent.nama} ({parentCores.length}C) → {coreCount}C cabang · {mappedCount} core dipetakan ·{' '}
            {Math.round(Math.max(0, Number(distance) || 0)).toLocaleString('id-ID')} m
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md bg-raise px-3.5 py-2 text-[12px] font-medium text-txt hover:bg-raise2"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!trimmedName}
              className="rounded-md bg-biru px-4 py-2 text-[12px] font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Buat Join Box
            </button>
          </div>
        </div>
      </form>
    </ModalShell>
  );
};

/* ==================== JOIN BOX MAPPING MODAL ==================== */

export const JoinBoxModal: React.FC<{
  items: FtthItems;
  feederId: number | null;
  onClose: () => void;
  onMapCore: (feederId: number, childCoreId: number, parentCoreId: number | null) => void;
  onStraightMap: (feederId: number) => void;
  onOpenBranch?: (feederId: number) => void;
}> = ({ items, feederId, onClose, onMapCore, onStraightMap, onOpenBranch }) => {
  const f = feederId !== null ? feederById(items, feederId) : null;
  const induk = f && f.indukId !== null ? feederById(items, f.indukId) : null;
  if (!f || !induk) return null;

  const coreInduk = items.cables.filter((c) =>
    tubeFeeder(items, induk.id).some((t) => t.id === c.tubeId)
  );
  const coreAnak = items.cables.filter((c) =>
    tubeFeeder(items, f.id).some((t) => t.id === c.tubeId)
  );
  const usedBySiblings = usedParentCoresByOtherBranches(items, induk.id, f.id);
  const multiTube = tubeFeeder(items, induk.id).length > 1;
  const tubeLabelById = new Map(tubeFeeder(items, induk.id).map((t, i) => [t.id, `T${i + 1}`]));

  return (
    <ModalShell
      title={`Pemetaan core — ${induk.nama} → ${f.nama}`}
      subtitle={`${coreInduk.length} core induk · ${coreAnak.length} core cabang · join di ${Math.round(f.joinJarak || 0).toLocaleString('id-ID')} m${usedBySiblings.size > 0 ? ` · ${usedBySiblings.size} dipakai cabang lain` : ''}`}
      maxWidth="max-w-[660px]"
      onClose={onClose}
      headerActions={
        <>
          <button
            type="button"
            onClick={() => onStraightMap(f.id)}
            className="whitespace-nowrap rounded-md bg-panel px-2.5 py-1.5 text-[11.5px] font-medium text-txt hover:bg-biru hover:text-white"
          >
            Sambung lurus
          </button>
          {onOpenBranch && (
            <button
              type="button"
              onClick={() => onOpenBranch(f.id)}
              className="whitespace-nowrap rounded-md bg-biru px-2.5 py-1.5 text-[11.5px] font-semibold text-white hover:opacity-90"
            >
              Buka cabang
            </button>
          )}
        </>
      }
    >
      <div className="space-y-2 p-4">
        {coreAnak.map((ca) => {
          const chosen = f.peta.find((m) => m.a === ca.id)?.i;
          return (
            <div
              key={ca.id}
              className="flex items-center gap-3 rounded-lg border border-line bg-ink px-3 py-2"
            >
              <span
                className="h-3 w-3 shrink-0 rounded-[3px] border border-white/25"
                style={{ backgroundColor: ca.color }}
              />
              <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-txt">
                {ca.coreId}. {ca.nama}
              </span>
              <span className="font-mono text-[11px] text-dim">←</span>
              <select
                value={chosen ?? ''}
                aria-label={`Sumber core ${ca.coreId} cabang`}
                onChange={(e) =>
                  onMapCore(f.id, ca.id, e.target.value === '' ? null : Number(e.target.value))
                }
                className="flex-1 rounded border border-line bg-panel px-2 py-1 text-[11.5px] text-txt"
              >
                <option value="">— tidak disambung —</option>
                {coreInduk.map((ci) => {
                  const usedInSameBranch = f.peta.some((m) => m.i === ci.id && m.a !== ca.id);
                  if (usedInSameBranch) return null;
                  const usedByBranch = usedBySiblings.get(ci.id);
                  const tPrefix = multiTube ? `${tubeLabelById.get(ci.tubeId) || ''} · ` : '';
                  return (
                    <option key={ci.id} value={ci.id} disabled={Boolean(usedByBranch)}>
                      {tPrefix}Core {ci.coreId}. {ci.nama}
                      {usedByBranch ? ` (dipakai di ${usedByBranch})` : ''}
                    </option>
                  );
                })}
              </select>
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
};

/* ==================== CLOSURE SVG MODAL ==================== */

export const ClosureModal: React.FC<{
  items: FtthItems;
  boxId: number | null;
  onClose: () => void;
}> = ({ items, boxId, onClose }) => {
  const [activeCableId, setActiveCableId] = useState<number | null>(null);
  const [fitMode, setFitMode] = useState(true);
  const [zoomPct, setZoomPct] = useState(130);
  const [viewportSize, setViewportSize] = useState({ w: 0, h: 0 });
  const viewportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveCableId(null);
    setFitMode(true);
  }, [boxId]);

  useEffect(() => {
    if (boxId === null) return;
    const el = viewportRef.current;
    if (!el) return;
    const update = () => {
      setViewportSize({
        w: Math.max(0, el.clientWidth - 20),
        h: Math.max(0, el.clientHeight - 20),
      });
    };
    update();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    ro?.observe(el);
    window.addEventListener('resize', update);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [boxId]);

  const box: OdpBox | undefined = boxId !== null ? items.boxes.find((b) => b.id === boxId) : undefined;
  if (!box) return null;

  const diagram = generateClosureDiagram(items, box, { activeCableId });
  const svgStr = diagram.svg;
  const activeZone =
    activeCableId !== null
      ? diagram.zones.find((z) => z.cableId === activeCableId) ?? null
      : null;

  const fitScale =
    viewportSize.w > 0 && viewportSize.h > 0
      ? Math.min(viewportSize.w / diagram.width, viewportSize.h / diagram.height)
      : 1.25;
  const clampedFitPct = Math.max(70, Math.min(200, Math.round(fitScale * 100)));
  const effectivePct = fitMode ? clampedFitPct : zoomPct;
  const renderWidth = Math.round(diagram.width * (effectivePct / 100));

  const stepZoom = (delta: number) => {
    setFitMode(false);
    setZoomPct((prev) => {
      const base = fitMode ? clampedFitPct : prev;
      return Math.max(75, Math.min(250, Math.round((base + delta) / 5) * 5));
    });
  };

  const resetFit = () => {
    setFitMode(true);
    setZoomPct(clampedFitPct);
  };

  const handleWheelZoom = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    stepZoom(e.deltaY < 0 ? 15 : -15);
  };

  const statusLabel = (s: 'lewat' | 'dipetik' | 'output' | 'campur') =>
    s === 'campur'
      ? 'Dipetik & Output'
      : s === 'dipetik'
      ? 'Dipetik'
      : s === 'output'
      ? 'Output'
      : 'Lewat / splice';

  const boxMetaParts: string[] = [];
  if (box.alamat) boxMetaParts.push(box.alamat);
  if (box.koor) {
    const parsed = uraiKoordinat(box.koor);
    if (parsed.ok && parsed.nilai) {
      const [la, ln] = parsed.nilai.split(',');
      boxMetaParts.push(`${la.trim()}, ${ln.trim()}`);
    }
  }
  const boxFeeder = box.feederId !== null ? feederById(items, box.feederId) : null;
  const ownTubes = boxFeeder ? tubeFeeder(items, boxFeeder.id) : [];
  const trayNo = Math.max(1, ownTubes.length ? 1 : 1);
  const modalSubtitle = `${boxMetaParts.length ? boxMetaParts.join(' · ') : `${rantaiTeks(box)} · ${box.numOutputs} port`} | SPLICE TRAY #${trayNo}`;

  const downloadSvg = () => {
    const file = `${noODP(items, box).replace(/[^\w-]+/g, '_')}_closure.svg`;
    triggerDownload(file, svgStr, 'image/svg+xml');
  };

  const downloadPng = () => {
    const img = new Image();
    const w = diagram.width;
    const h = diagram.height;
    img.onload = () => {
      const cv = document.createElement('canvas');
      cv.width = w * 2;
      cv.height = h * 2;
      const c2 = cv.getContext('2d');
      if (!c2) return;
      c2.fillStyle = '#0E1522';
      c2.fillRect(0, 0, cv.width, cv.height);
      c2.drawImage(img, 0, 0, cv.width, cv.height);
      const a = document.createElement('a');
      a.download = `${noODP(items, box).replace(/[^\w-]+/g, '_')}_closure.png`;
      a.href = cv.toDataURL('image/png');
      a.click();
    };
    const encoded = new TextEncoder().encode(svgStr);
    const bin = Array.from(encoded, (b) => String.fromCharCode(b)).join('');
    img.src = `data:image/svg+xml;base64,${btoa(bin)}`;
  };

  const stageChain = tahapDari(box);
  const stageDesc = `${stageChain.map((t, i) => `S${i + 1} 1:${t.r}`).join(' > ')}${
    stageChain.length > 1 ? ' (Cascaded)' : ''
  }`;

  return (
    <ModalShell
      title={`DIAGRAM CLOSURE — ${noODP(items, box)}`}
      subtitle={modalSubtitle}
      maxWidth="max-w-[97vw] 2xl:max-w-[1520px]"
      backdropClassName="bg-[#060A12]/80 p-2 sm:p-3"
      panelClassName="h-[94vh] border-[#263349] bg-[#0E1522]"
      bodyClassName="flex flex-col overflow-hidden bg-[#0E1522]"
      onClose={onClose}
      headerActions={
        <>
          <div className="flex items-center rounded-md border border-[#2D3B52] bg-[#162032] p-0.5">
            <button
              type="button"
              onClick={() => stepZoom(-20)}
              aria-label="Perkecil diagram closure"
              title="Perkecil"
              className="grid h-7 w-7 place-items-center rounded text-[#CBD5E1] hover:bg-[#23324A] hover:text-white"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[44px] px-1 text-center font-mono text-[11px] font-semibold text-[#F1F5F9]">
              {effectivePct}%
            </span>
            <button
              type="button"
              onClick={() => stepZoom(20)}
              aria-label="Perbesar diagram closure"
              title="Perbesar"
              className="grid h-7 w-7 place-items-center rounded text-[#CBD5E1] hover:bg-[#23324A] hover:text-white"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={resetFit}
              title="Sesuaikan ukuran layar"
              className={`ml-0.5 flex h-7 items-center gap-1 rounded px-2 text-[11px] font-medium ${
                fitMode
                  ? 'bg-[#2563EB]/25 text-[#60A5FA]'
                  : 'text-[#94A3B8] hover:bg-[#23324A] hover:text-white'
              }`}
            >
              <Maximize2 className="h-3 w-3" />
              <span className="hidden sm:inline">Sesuaikan</span>
            </button>
          </div>
          <button
            type="button"
            onClick={downloadSvg}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[#334155] bg-[#182233] px-3 py-1.5 text-[11.5px] font-medium text-[#E2E8F0] hover:bg-[#223047]"
          >
            <Download className="h-3.5 w-3.5" />
            Unduh SVG
          </button>
          <button
            type="button"
            onClick={downloadPng}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-[#3B82F6] px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-[#2563EB]"
          >
            <Download className="h-3.5 w-3.5" />
            Unduh PNG
          </button>
        </>
      }
    >
      <div
        ref={viewportRef}
        onWheel={handleWheelZoom}
        className="flex min-h-0 flex-1 overflow-auto bg-[#0E1522] p-1.5 sm:p-2"
      >
        <div
          style={{ width: `${renderWidth}px` }}
          className="relative m-auto shrink-0 overflow-hidden rounded-[8px] border border-[#223047] bg-[#0E1522] shadow-2xl"
        >
          <img
            src={`data:image/svg+xml;utf8,${encodeURIComponent(svgStr)}`}
            alt={`Diagram closure ${noODP(items, box)}`}
            className="block h-auto w-full select-none"
            draggable={false}
          />
          {diagram.zones.map((z) => {
            const isSelected = activeCableId === z.cableId;
            return (
              <button
                key={z.cableId}
                type="button"
                aria-pressed={isSelected}
                aria-label={`Sorot Core ${String(z.coreId).padStart(2, '0')} ${z.nama} (${statusLabel(z.status)})`}
                onClick={() =>
                  setActiveCableId((prev) => (prev === z.cableId ? null : z.cableId))
                }
                title={`Core ${String(z.coreId).padStart(2, '0')} (${z.nama}) · ${statusLabel(z.status)}`}
                style={{
                  left: `${(z.x / z.svgW) * 100}%`,
                  top: `${(z.y / z.svgH) * 100}%`,
                  width: `${(z.w / z.svgW) * 100}%`,
                  height: `${(z.h / z.svgH) * 100}%`,
                }}
                className="absolute cursor-pointer rounded bg-transparent transition-colors hover:bg-white/[0.04] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#60A5FA]"
              />
            );
          })}
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#1E293B] bg-[#0F172A] px-4 py-2 text-[11px] text-[#94A3B8]">
        <div className="flex flex-wrap items-center gap-2">
          <span>
            Tahap Splitter:{' '}
            <strong className="font-medium text-[#E2E8F0]">{stageDesc}</strong>
          </span>
          {activeZone ? (
            <span className="inline-flex items-center gap-1.5 rounded border border-[#334155] bg-[#182233] px-2 py-0.5 text-[10.5px] font-medium text-[#F1F5F9]">
              <span
                className="inline-block h-2 w-2 rounded-full border border-white/30"
                style={{ backgroundColor: activeZone.color }}
              />
              Core {String(activeZone.coreId).padStart(2, '0')} ({activeZone.nama}) ·{' '}
              {statusLabel(activeZone.status)}
              <button
                type="button"
                onClick={() => setActiveCableId(null)}
                className="ml-1 text-[#60A5FA] hover:underline"
              >
                Reset
              </button>
            </span>
          ) : (
            <span className="text-[#64748B]">· Klik baris core untuk menyorot jalur</span>
          )}
        </div>
        <span className="text-[#94A3B8]">
          Format ekspor: SVG &amp; Gambar Resolusi Tinggi 2× (PNG)
        </span>
      </div>
    </ModalShell>
  );
};

/* ==================== CUSTOM CONFIRM / PROMPT DIALOG ==================== */

export interface DialogRequest {
  type: 'confirm' | 'prompt';
  title: string;
  message: string;
  defaultValue?: string;
  inputType?: 'text' | 'number';
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: (value?: string) => void;
}

export const AppDialog: React.FC<{
  dialog: DialogRequest | null;
  onClose: () => void;
}> = ({ dialog, onClose }) => {
  const [val, setVal] = useState('');

  useEffect(() => {
    if (dialog) setVal(dialog.defaultValue ?? '');
  }, [dialog]);

  if (!dialog) return null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const fn = dialog.onConfirm;
    const value = dialog.type === 'prompt' ? val : undefined;
    onClose();
    fn(value);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={dialog.title}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4"
    >
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-xl border border-line2 bg-panel p-5 shadow-2xl"
      >
        <h2 className="font-display text-lg font-bold text-txt">{dialog.title}</h2>
        <p className="mt-1.5 whitespace-pre-line text-[12.5px] leading-relaxed text-muted">
          {dialog.message}
        </p>
        {dialog.type === 'prompt' && (
          <input
            type={dialog.inputType || 'text'}
            autoFocus
            value={val}
            onChange={(e) => setVal(e.target.value)}
            className="mt-3 w-full rounded-md border border-line bg-ink px-3 py-2 text-[13px] text-txt"
          />
        )}
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-raise px-3.5 py-2 text-[12px] font-medium text-txt hover:bg-raise2"
          >
            Batal
          </button>
          <button
            type="submit"
            className={`rounded-md px-4 py-2 text-[12px] font-semibold text-white hover:opacity-90 ${
              dialog.danger ? 'bg-merah' : 'bg-biru'
            }`}
          >
            {dialog.confirmLabel || 'Lanjutkan'}
          </button>
        </div>
      </form>
    </div>
  );
};

/* ==================== TOAST NOTIFICATIONS ==================== */

export const ToastContainer: React.FC<{
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}> = ({ toasts, onDismiss }) => {
  if (!toasts.length) return null;
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-10 right-4 z-[110] flex w-full max-w-sm flex-col gap-2"
    >
      {toasts.map((t) => {
        const border =
          t.tone === 'ok'
            ? 'border-hijau/60'
            : t.tone === 'warn'
              ? 'border-jingga/60'
              : t.tone === 'err'
                ? 'border-merah/60'
                : 'border-biru/60';
        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start justify-between gap-3 rounded-lg border bg-panel/95 px-3.5 py-2.5 text-[12px] text-txt shadow-lg ${border}`}
          >
            <span>{t.text}</span>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Tutup notifikasi"
              className="text-dim hover:text-txt"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
