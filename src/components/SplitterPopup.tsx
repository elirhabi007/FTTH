import React, { useEffect, useState } from 'react';
import { ExternalLink, Trash2, X, Grid } from 'lucide-react';
import { FtthItems, OdpBox, RASIO_PILIHAN } from '../types/ftth';
import {
  boxFeeder,
  portBebas,
  rantaiTeks,
  tahapDari,
  tahapRingkas,
  tautanMaps,
  uraiKoordinat,
  warnaRasio,
} from '../core/ftthLogic';

interface SplitterPopupProps {
  items: FtthItems;
  box: OdpBox | null;
  position: { x: number; y: number };
  onClose: () => void;
  onSaveMeta: (boxId: number, patch: { nama: string | null; alamat: string | null; koor: string | null; jarak: number }) => void;
  onMoveFeeder: (boxId: number, feederId: number) => void;
  onAddStage: (boxId: number) => void;
  onChangeStageRatio: (boxId: number, stageIdx: number, ratio: number) => void;
  onChangeStageSource: (boxId: number, stageIdx: number, value: string) => void;
  onToggleStageCompact: (boxId: number, stageIdx: number) => void;
  onDeleteStage: (boxId: number, stageIdx: number) => void;
  onOpenInfo: (boxId: number) => void;
  onOpenClosure: (boxId: number) => void;
  onToggleFocus: (boxId: number) => void;
  onDeleteBox: (box: OdpBox) => void;
  onNotify: (text: string, tone?: 'info' | 'warn' | 'ok' | 'err') => void;
}

function isDescendant(box: OdpBox, calon: number, induk: number): boolean {
  const T = tahapDari(box);
  let n = calon;
  let guard = 0;
  while (n >= 0 && guard++ < 50) {
    if (n === induk) return true;
    n = T[n] ? T[n].dari : -1;
  }
  return false;
}

export const SplitterPopup: React.FC<SplitterPopupProps> = ({
  items,
  box,
  position,
  onClose,
  onSaveMeta,
  onMoveFeeder,
  onAddStage,
  onChangeStageRatio,
  onChangeStageSource,
  onToggleStageCompact,
  onDeleteStage,
  onOpenInfo,
  onOpenClosure,
  onToggleFocus,
  onDeleteBox,
  onNotify,
}) => {
  const [nama, setNama] = useState('');
  const [alamat, setAlamat] = useState('');
  const [koor, setKoor] = useState('');
  const [jarak, setJarak] = useState('0');

  useEffect(() => {
    if (!box) return;
    setNama(box.nama || '');
    setAlamat(box.alamat || '');
    setKoor(box.koor || '');
    setJarak(String(Math.round(box.jarak || 0)));
  }, [box]);

  if (!box) return null;

  const T = tahapDari(box);
  const bebas = portBebas(box);
  const orderNo = boxFeeder(items, box.feederId).indexOf(box) + 1;
  const mapsHref = tautanMaps(koor || box.koor);
  const usedRatios = [...new Set(T.map((t) => t.r))].sort((a, b) => a - b);

  const clampedLeft = Math.max(12, Math.min(position.x, window.innerWidth - 312));
  const clampedTop = Math.max(12, Math.min(position.y, window.innerHeight - 540));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = uraiKoordinat(koor);
    if (!parsed.ok) {
      onNotify(parsed.pesan || 'Koordinat tidak valid.', 'err');
      return;
    }
    const distNum = Math.max(0, Number(jarak) || 0);
    setKoor(parsed.nilai || '');
    onSaveMeta(box.id, {
      nama: nama.trim() || null,
      alamat: alamat.trim() || null,
      koor: parsed.nilai || null,
      jarak: distNum,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-label="Pengaturan splitter"
      style={{ left: clampedLeft, top: clampedTop }}
      className="fixed z-50 max-h-[calc(100vh-28px)] w-[296px] overflow-y-auto rounded-xl border border-line2 bg-panel p-3.5 shadow-2xl"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-display text-[15px] font-bold text-txt">Pengaturan splitter</h2>
          <p className="truncate font-mono text-[10px] text-dim">
            ODP-{orderNo > 0 ? orderNo : 1} · {rantaiTeks(box)} · {box.numOutputs} port
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pengaturan splitter"
          className="grid h-6 w-6 place-items-center rounded text-dim hover:bg-raise hover:text-txt"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSave} className="mt-3 space-y-2.5">
        <div>
          <label htmlFor="smNama" className="mb-1 block text-[10.5px] font-medium text-dim">
            Nama ODP
          </label>
          <input
            id="smNama"
            type="text"
            maxLength={32}
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="ODP Pasar Baru"
            className="w-full rounded-md border border-line bg-ink px-2.5 py-1.5 text-[12px] text-txt"
          />
        </div>

        <div>
          <label htmlFor="smAlamat" className="mb-1 block text-[10.5px] font-medium text-dim">
            Alamat
          </label>
          <input
            id="smAlamat"
            type="text"
            maxLength={64}
            value={alamat}
            onChange={(e) => setAlamat(e.target.value)}
            placeholder="Jl. Raya Blok I-33"
            className="w-full rounded-md border border-line bg-ink px-2.5 py-1.5 text-[12px] text-txt"
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2">
            <label htmlFor="smKoor" className="mb-1 block text-[10.5px] font-medium text-dim">
              Koordinat / tautan Maps
            </label>
            <div className="flex gap-1">
              <input
                id="smKoor"
                type="text"
                value={koor}
                onChange={(e) => setKoor(e.target.value)}
                placeholder="-4.798, 105.448"
                className="min-w-0 flex-1 rounded-md border border-line bg-ink px-2 py-1.5 font-mono text-[11px] text-txt"
              />
              {mapsHref && (
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Buka di Google Maps"
                  title="Buka di Google Maps"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-raise text-muted hover:bg-biru hover:text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
          <div>
            <label htmlFor="smJarak" className="mb-1 block text-[10.5px] font-medium text-dim">
              Jarak (m)
            </label>
            <input
              id="smJarak"
              type="number"
              min={0}
              step={10}
              value={jarak}
              onChange={(e) => setJarak(e.target.value)}
              className="w-full rounded-md border border-line bg-ink px-2 py-1.5 font-mono text-[11px] tabular-nums text-txt"
            />
          </div>
        </div>

        <div>
          <label htmlFor="smFeeder" className="mb-1 block text-[10.5px] font-medium text-dim">
            Feeder
          </label>
          <select
            id="smFeeder"
            value={box.feederId ?? ''}
            onChange={(e) => onMoveFeeder(box.id, Number(e.target.value))}
            className="w-full rounded-md border border-line bg-ink px-2.5 py-1.5 text-[12px] text-txt"
          >
            {items.feeders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nama}
              </option>
            ))}
          </select>
        </div>

        {/* Cascaded splitter stages */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[10.5px] font-medium text-dim">Splitter bertingkat</span>
            <button
              type="button"
              onClick={() => onAddStage(box.id)}
              className="text-[11px] font-semibold text-hijau hover:underline"
            >
              + Tambah tahap
            </button>
          </div>
          <div className="space-y-1.5">
            {T.map((t, i) => {
              const wr = warnaRasio(t.r);
              return (
                <div
                  key={i}
                  className="flex items-center gap-1 rounded-md border border-line bg-ink p-1.5"
                >
                  <span
                    className="shrink-0 rounded px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-white"
                    style={{ backgroundColor: wr.isi }}
                  >
                    S{i + 1}
                  </span>
                  <select
                    value={t.r}
                    aria-label={`Rasio splitter tahap ${i + 1}`}
                    onChange={(e) => onChangeStageRatio(box.id, i, Number(e.target.value))}
                    className="rounded border border-line bg-panel px-1 py-1 font-mono text-[11px] text-txt"
                  >
                    {RASIO_PILIHAN.map((r) => (
                      <option key={r} value={r}>
                        1:{r}
                      </option>
                    ))}
                  </select>
                  <select
                    value={t.dari === -1 ? '-1' : `${t.dari}:${t.dariPort}`}
                    aria-label={`Sumber splitter tahap ${i + 1}`}
                    onChange={(e) => onChangeStageSource(box.id, i, e.target.value)}
                    className="min-w-0 flex-1 rounded border border-line bg-panel px-1 py-1 text-[11px] text-txt"
                  >
                    <option value="-1">← dari IN</option>
                    {T.map((t2, j) => {
                      if (j === i || isDescendant(box, j, i)) return null;
                      return Array.from({ length: t2.r }, (_, p) => {
                        const taken = T.some(
                          (t3, k) => k !== i && t3.dari === j && t3.dariPort === p
                        );
                        if (taken) return null;
                        return (
                          <option key={`${j}:${p}`} value={`${j}:${p}`}>
                            ← S{j + 1}-{p + 1}
                          </option>
                        );
                      });
                    })}
                  </select>
                  <button
                    type="button"
                    onClick={() => onToggleStageCompact(box.id, i)}
                    aria-label={`Mode ringkas tahap ${i + 1}`}
                    title="Ringkas port sebagai blok drop"
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded ${
                      tahapRingkas(box, i) ? 'bg-biru text-white' : 'bg-raise text-dim hover:text-txt'
                    }`}
                  >
                    <Grid className="h-3 w-3" />
                  </button>
                  {T.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteStage(box.id, i)}
                      aria-label={`Hapus tahap ${i + 1}`}
                      className="grid h-6 w-6 shrink-0 place-items-center rounded bg-merah/20 text-merah hover:bg-merah hover:text-white"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[9.5px] text-dim">
            <span>{bebas.length} keluaran</span>
            {usedRatios.map((r) => (
              <span key={r} className="inline-flex items-center gap-1">
                <span
                  className="h-2 w-2 rounded-[2px]"
                  style={{ backgroundColor: warnaRasio(r).isi }}
                />
                1:{r}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-1.5 pt-1">
          <button
            type="submit"
            className="w-full rounded-md bg-biru py-2 text-[12px] font-semibold text-white hover:opacity-90"
          >
            Simpan perubahan
          </button>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenInfo(box.id);
              }}
              className="rounded-md bg-tosca py-1.5 text-[11.5px] font-semibold text-[#04150F] hover:opacity-90"
            >
              Rincian daya
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenClosure(box.id);
              }}
              className="rounded-md bg-ungu py-1.5 text-[11.5px] font-semibold text-white hover:opacity-90"
            >
              Lihat closure
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onToggleFocus(box.id);
              }}
              className="rounded-md bg-jingga py-1.5 text-[11.5px] font-semibold text-[#1B1005] hover:opacity-90"
            >
              Fokus ODP
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onDeleteBox(box);
              }}
              className="rounded-md bg-merah py-1.5 text-[11.5px] font-semibold text-white hover:opacity-90"
            >
              Hapus ODP
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
