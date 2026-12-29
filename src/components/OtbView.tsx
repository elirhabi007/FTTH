import React from 'react';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import {
  FtthItems,
  OTB_KAPASITAS,
  OTB_KONEKTOR,
  OtbDevice,
} from '../types/ftth';
import { findOltForOtbPort, tubeFeeder } from '../core/ftthLogic';

interface OtbViewProps {
  items: FtthItems;
  onAddOtb: () => void;
  onUpdateOtb: (id: number, patch: Partial<OtbDevice>) => void;
  onSetOtbPortCount: (id: number, count: number) => void;
  onUpdateOtbPort: (
    otbId: number,
    portNo: number,
    patch: { feederId?: number | null; cableId?: number | null; catatan?: string }
  ) => void;
  onDeleteOtb: (id: number) => void;
  onOpenOlt: () => void;
}

export const OtbView: React.FC<OtbViewProps> = ({
  items,
  onAddOtb,
  onUpdateOtb,
  onSetOtbPortCount,
  onUpdateOtbPort,
  onDeleteOtb,
  onOpenOlt,
}) => {
  const otbs = items.otbs || [];
  const totalPorts = otbs.reduce((a, b) => a + b.ports.length, 0);
  const patchedFromOlt = otbs.reduce(
    (a, b) => a + b.ports.filter((p) => findOltForOtbPort(items, b.id, p.no) !== null).length,
    0
  );
  const splicedToFeeder = otbs.reduce(
    (a, b) => a + b.ports.filter((p) => p.feederId !== null).length,
    0
  );

  return (
    <section aria-label="Manajemen OTB" className="h-full overflow-y-auto bg-ink p-5 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-txt">
              Manajemen OTB
            </h1>
            <p className="mt-1 text-[13px] text-muted">
              {otbs.length === 0
                ? 'Optical Termination Box — titik terminasi patchcord dari OLT ke kabel feeder.'
                : `${otbs.length} OTB · ${patchedFromOlt} port tersambung dari OLT · ${splicedToFeeder}/${totalPorts} port menuju feeder`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenOlt}
              className="whitespace-nowrap rounded-lg bg-raise px-3.5 py-2 text-[12.5px] font-medium text-txt transition-colors hover:bg-raise2"
            >
              Atur OLT
            </button>
            <button
              type="button"
              onClick={onAddOtb}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-ungu px-4 py-2 text-[12.5px] font-semibold text-white transition-opacity hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Tambah OTB
            </button>
          </div>
        </div>

        {/* Signal path banner */}
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-panel px-4 py-3 text-[12px] text-muted">
          <span className="rounded bg-tosca/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-tosca">
            OLT (Port PON)
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-dim" />
          <span className="rounded bg-ungu/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#C4B5FD]">
            OTB (Adapter / Pigtail)
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-dim" />
          <span className="rounded bg-biru/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#93C5FD]">
            Feeder (Tube &amp; Core)
          </span>
          <span className="text-[11px] text-dim xl:ml-auto">
            Hubungkan feeder di sini, lalu pilih port OTB pada menu Manajemen OLT.
          </span>
        </div>

        {otbs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line2 p-10 text-center">
            <h2 className="font-display text-lg font-bold text-txt">Belum ada OTB</h2>
            <p className="mx-auto mt-1.5 max-w-md text-[12.5px] text-muted">
              Tambahkan OTB (Optical Termination Box) untuk memetakan patchcord dari setiap port
              PON OLT menuju core kabel feeder.
            </p>
            <button
              type="button"
              onClick={onAddOtb}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-ungu px-4 py-2 text-[12.5px] font-semibold text-white hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Tambah OTB pertama
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {otbs.map((otb) => {
              const aktifCount = otb.ports.filter(
                (p) => p.feederId !== null || findOltForOtbPort(items, otb.id, p.no) !== null
              ).length;
              return (
                <div
                  key={otb.id}
                  className="overflow-hidden rounded-xl border border-line bg-panel"
                >
                  <div className="flex flex-wrap items-center gap-2 border-b border-line bg-raise/50 px-4 py-3">
                    <input
                      type="text"
                      value={otb.nama}
                      aria-label={`Nama OTB ${otb.nama}`}
                      onChange={(e) => onUpdateOtb(otb.id, { nama: e.target.value })}
                      className="w-[180px] rounded-md border border-line bg-ink px-2.5 py-1.5 font-display text-[14px] font-bold text-txt"
                    />
                    <select
                      value={otb.tipeKonektor}
                      aria-label={`Tipe konektor ${otb.nama}`}
                      onChange={(e) => onUpdateOtb(otb.id, { tipeKonektor: e.target.value })}
                      className="rounded-md border border-line bg-ink px-2.5 py-1.5 font-mono text-[12px] text-txt"
                    >
                      {OTB_KONEKTOR.map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </select>
                    <select
                      value={otb.ports.length}
                      aria-label={`Kapasitas port ${otb.nama}`}
                      onChange={(e) => onSetOtbPortCount(otb.id, Number(e.target.value))}
                      className="rounded-md border border-line bg-ink px-2.5 py-1.5 text-[12px] text-txt"
                    >
                      {OTB_KAPASITAS.map((n) => (
                        <option key={n} value={n}>
                          {n} port
                        </option>
                      ))}
                    </select>
                    <span className="ml-auto font-mono text-[11px] tabular-nums text-muted">
                      {aktifCount}/{otb.ports.length} terpakai
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteOtb(otb.id)}
                      aria-label={`Hapus ${otb.nama}`}
                      className="flex items-center gap-1 rounded-md bg-raise px-2.5 py-1.5 text-[11.5px] font-medium text-muted hover:bg-merah hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </div>

                  <div className="border-b border-line px-4 py-2.5">
                    <input
                      type="text"
                      value={otb.lokasi}
                      placeholder="Lokasi / rak OTB (mis. Rak Server POP Utama)"
                      aria-label={`Lokasi ${otb.nama}`}
                      onChange={(e) => onUpdateOtb(otb.id, { lokasi: e.target.value })}
                      className="w-full rounded-md border border-line bg-ink px-3 py-1.5 text-[12px] text-txt placeholder:text-dim"
                    />
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-[12px]">
                      <thead>
                        <tr className="border-b border-line text-[10.5px] font-medium text-dim">
                          <th className="whitespace-nowrap px-4 py-2">Port OTB</th>
                          <th className="whitespace-nowrap px-3 py-2">Masuk dari OLT</th>
                          <th className="whitespace-nowrap px-3 py-2">Feeder tujuan</th>
                          <th className="whitespace-nowrap px-3 py-2">Core feeder</th>
                          <th className="whitespace-nowrap px-4 py-2">Keterangan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {otb.ports.map((p) => {
                          const oltSrc = findOltForOtbPort(items, otb.id, p.no);
                          const feederCables =
                            p.feederId === null
                              ? []
                              : items.cables.filter((c) =>
                                  tubeFeeder(items, p.feederId!).some((t) => t.id === c.tubeId)
                                );
                          const selectedCable = items.cables.find((c) => c.id === p.cableId);
                          const isActive = Boolean(oltSrc) || p.feederId !== null;
                          return (
                            <tr
                              key={p.no}
                              className="border-t border-line first:border-t-0 hover:bg-raise/30"
                            >
                              <td className="whitespace-nowrap px-4 py-2">
                                <span
                                  className={`inline-block rounded px-2 py-0.5 font-mono text-[10.5px] font-bold ${
                                    isActive
                                      ? 'bg-ungu text-white'
                                      : 'border border-line text-dim'
                                  }`}
                                >
                                  P{p.no}
                                </span>
                              </td>
                              <td className="whitespace-nowrap px-3 py-2">
                                {oltSrc ? (
                                  <span className="inline-flex items-center gap-1.5 rounded bg-tosca/15 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-tosca">
                                    {oltSrc.olt.nama} · PON {oltSrc.port.no} ({oltSrc.port.sfp} dBm)
                                  </span>
                                ) : (
                                  <span className="text-[11px] text-dim">— belum tersambung —</span>
                                )}
                              </td>
                              <td className="px-3 py-2">
                                <select
                                  value={p.feederId ?? ''}
                                  aria-label={`Feeder tujuan ${otb.nama} P${p.no}`}
                                  onChange={(e) =>
                                    onUpdateOtbPort(otb.id, p.no, {
                                      feederId:
                                        e.target.value === '' ? null : Number(e.target.value),
                                      cableId: null,
                                    })
                                  }
                                  className="w-full min-w-[140px] rounded border border-line bg-ink px-2 py-1 text-[12px] text-txt"
                                >
                                  <option value="">— belum dipakai —</option>
                                  {items.feeders.map((f) => (
                                    <option key={f.id} value={f.id}>
                                      {f.nama}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="px-3 py-2">
                                <div className="flex items-center gap-2">
                                  <select
                                    value={p.cableId ?? ''}
                                    disabled={p.feederId === null}
                                    aria-label={`Core feeder ${otb.nama} P${p.no}`}
                                    onChange={(e) =>
                                      onUpdateOtbPort(otb.id, p.no, {
                                        cableId:
                                          e.target.value === '' ? null : Number(e.target.value),
                                      })
                                    }
                                    className="w-full min-w-[140px] rounded border border-line bg-ink px-2 py-1 text-[12px] text-txt disabled:opacity-45"
                                  >
                                    <option value="">— semua core —</option>
                                    {feederCables.map((c) => (
                                      <option key={c.id} value={c.id}>
                                        Core {c.coreId} · {c.nama}
                                      </option>
                                    ))}
                                  </select>
                                  {selectedCable && (
                                    <span
                                      className="h-3.5 w-3.5 shrink-0 rounded-[3px] border border-white/30"
                                      style={{ backgroundColor: selectedCable.color }}
                                      title={selectedCable.nama}
                                    />
                                  )}
                                </div>
                              </td>
                              <td className="px-4 py-2">
                                <input
                                  type="text"
                                  value={p.catatan}
                                  placeholder="Keterangan pigtail / adapter…"
                                  aria-label={`Keterangan ${otb.nama} P${p.no}`}
                                  onChange={(e) =>
                                    onUpdateOtbPort(otb.id, p.no, { catatan: e.target.value })
                                  }
                                  className="w-full min-w-[150px] rounded border border-line bg-ink px-2 py-1 text-[12px] text-txt placeholder:text-dim"
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
