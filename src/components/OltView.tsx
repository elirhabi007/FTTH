import React from 'react';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import { FtthItems, OLT_MEREK, OltDevice } from '../types/ftth';
import { feederById, findOtbPortLink, tubeFeeder } from '../core/ftthLogic';

interface OltViewProps {
  items: FtthItems;
  onAddOlt: () => void;
  onUpdateOlt: (id: number, patch: Partial<OltDevice>) => void;
  onSetOltPortCount: (id: number, count: number) => void;
  onUpdatePort: (
    oltId: number,
    portNo: number,
    patch: {
      otbId?: number | null;
      otbPortNo?: number | null;
      feederId?: number | null;
      cableId?: number | null;
      sfp?: number;
      catatan?: string;
    }
  ) => void;
  onDeleteOlt: (id: number) => void;
  onOpenOtb: () => void;
}

export const OltView: React.FC<OltViewProps> = ({
  items,
  onAddOlt,
  onUpdateOlt,
  onSetOltPortCount,
  onUpdatePort,
  onDeleteOlt,
  onOpenOtb,
}) => {
  const otbs = items.otbs || [];
  const totalPorts = items.olts.reduce((a, o) => a + o.ports.length, 0);
  const usedPorts = items.olts.reduce(
    (a, o) =>
      a +
      o.ports.filter(
        (p) => (p.otbId !== null && p.otbId !== undefined) || p.feederId !== null
      ).length,
    0
  );

  return (
    <section aria-label="Manajemen OLT" className="h-full overflow-y-auto bg-ink p-5 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-txt">
              Manajemen OLT
            </h1>
            <p className="mt-1 text-[13px] text-muted">
              {items.olts.length === 0
                ? 'Catat perangkat OLT beserta daya SFP per port PON dan sambungannya ke OTB.'
                : `${items.olts.length} OLT · ${usedPorts} dari ${totalPorts} port PON terpakai`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenOtb}
              className="whitespace-nowrap rounded-lg bg-raise px-3.5 py-2 text-[12.5px] font-medium text-txt transition-colors hover:bg-raise2"
            >
              Atur OTB
            </button>
            <button
              type="button"
              onClick={onAddOlt}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-tosca px-4 py-2 text-[12.5px] font-semibold text-[#04150F] transition-opacity hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Tambah OLT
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
            OTB (Patchcord)
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-dim" />
          <span className="rounded bg-biru/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#93C5FD]">
            Feeder
          </span>
          <span className="ml-auto text-[11px] text-dim">
            {otbs.length === 0
              ? 'Belum ada OTB — Anda bisa menambah OTB atau menghubungkan langsung ke feeder.'
              : 'Pilih OTB dan nomor port untuk mengikuti alur ke feeder secara otomatis.'}
          </span>
        </div>

        {items.olts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line2 p-10 text-center">
            <h2 className="font-display text-lg font-bold text-txt">Belum ada OLT</h2>
            <p className="mx-auto mt-1.5 max-w-md text-[12.5px] text-muted">
              Tambahkan perangkat OLT agar perhitungan daya optik di setiap ODP menggunakan daya
              port PON yang sebenarnya.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.olts.map((o) => {
              const dipakai = o.ports.filter(
                (p) => (p.otbId !== null && p.otbId !== undefined) || p.feederId !== null
              ).length;
              return (
                <div
                  key={o.id}
                  className="overflow-hidden rounded-xl border border-line bg-panel"
                >
                  <div className="flex flex-wrap items-center gap-2 border-b border-line bg-raise/50 px-4 py-3">
                    <input
                      type="text"
                      value={o.nama}
                      aria-label={`Nama OLT ${o.nama}`}
                      onChange={(e) => onUpdateOlt(o.id, { nama: e.target.value })}
                      className="w-[160px] rounded-md border border-line bg-ink px-2.5 py-1.5 font-display text-[14px] font-bold text-txt"
                    />
                    <select
                      value={o.merek}
                      aria-label={`Merek ${o.nama}`}
                      onChange={(e) => onUpdateOlt(o.id, { merek: e.target.value })}
                      className="rounded-md border border-line bg-ink px-2.5 py-1.5 text-[12px] text-txt"
                    >
                      {Object.keys(OLT_MEREK).map((k) => (
                        <option key={k} value={k}>
                          {OLT_MEREK[k].nama}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={o.model}
                      placeholder="Model / seri"
                      aria-label={`Model ${o.nama}`}
                      onChange={(e) => onUpdateOlt(o.id, { model: e.target.value })}
                      className="w-[140px] rounded-md border border-line bg-ink px-2.5 py-1.5 text-[12px] text-txt placeholder:text-dim"
                    />
                    <select
                      value={o.ports.length}
                      aria-label={`Jumlah port ${o.nama}`}
                      onChange={(e) => onSetOltPortCount(o.id, Number(e.target.value))}
                      className="rounded-md border border-line bg-ink px-2.5 py-1.5 text-[12px] text-txt"
                    >
                      {[1, 2, 4, 8, 16].map((n) => (
                        <option key={n} value={n}>
                          {n} port
                        </option>
                      ))}
                    </select>
                    <span className="ml-auto font-mono text-[11px] tabular-nums text-muted">
                      {dipakai}/{o.ports.length} terpakai
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteOlt(o.id)}
                      aria-label={`Hapus ${o.nama}`}
                      className="flex items-center gap-1 rounded-md bg-raise px-2.5 py-1.5 text-[11.5px] font-medium text-muted hover:bg-merah hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </div>

                  <div className="border-b border-line px-4 py-2.5">
                    <input
                      type="text"
                      value={o.lokasi}
                      placeholder="Lokasi perangkat (mis. POP Utama Seputih)"
                      aria-label={`Lokasi ${o.nama}`}
                      onChange={(e) => onUpdateOlt(o.id, { lokasi: e.target.value })}
                      className="w-full rounded-md border border-line bg-ink px-3 py-1.5 text-[12px] text-txt placeholder:text-dim"
                    />
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-[12px]">
                      <thead>
                        <tr className="border-b border-line text-[10.5px] font-medium text-dim">
                          <th className="whitespace-nowrap px-4 py-2">Port PON</th>
                          <th className="whitespace-nowrap px-3 py-2">Daya SFP</th>
                          <th className="whitespace-nowrap px-3 py-2">OTB tujuan</th>
                          <th className="whitespace-nowrap px-3 py-2">Port OTB</th>
                          <th className="whitespace-nowrap px-3 py-2">Jalur feeder</th>
                          <th className="whitespace-nowrap px-4 py-2">Keterangan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {o.ports.map((p) => {
                          const hasOtb = p.otbId !== null && p.otbId !== undefined;
                          const selectedOtb = hasOtb
                            ? otbs.find((x) => x.id === p.otbId) || null
                            : null;
                          const otbLink = findOtbPortLink(items, p.otbId, p.otbPortNo);
                          const otbFeeder = otbLink
                            ? feederById(items, otbLink.port.feederId)
                            : null;
                          const otbCable = otbLink
                            ? items.cables.find((c) => c.id === otbLink.port.cableId)
                            : null;

                          // Direct legacy mode fallback (when no OTB chosen but feederId set)
                          const isDirectLegacy = !hasOtb && p.feederId !== null;
                          const directFeeder = isDirectLegacy
                            ? feederById(items, p.feederId)
                            : null;
                          const directCables = isDirectLegacy
                            ? items.cables.filter((c) =>
                                tubeFeeder(items, p.feederId!).some((t) => t.id === c.tubeId)
                              )
                            : [];
                          const isActive = hasOtb || isDirectLegacy;

                          return (
                            <tr
                              key={p.no}
                              className="border-t border-line first:border-t-0 hover:bg-raise/30"
                            >
                              <td className="whitespace-nowrap px-4 py-2">
                                <span
                                  className={`inline-block rounded px-2 py-0.5 font-mono text-[10.5px] font-bold ${
                                    isActive
                                      ? 'bg-tosca text-[#04150F]'
                                      : 'border border-line text-dim'
                                  }`}
                                >
                                  PON {p.no}
                                </span>
                              </td>
                              <td className="px-3 py-2">
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="number"
                                    step="0.5"
                                    value={p.sfp}
                                    aria-label={`Daya SFP ${o.nama} PON ${p.no}`}
                                    onChange={(e) => {
                                      const val = parseFloat(e.target.value);
                                      if (Number.isFinite(val)) {
                                        onUpdatePort(o.id, p.no, { sfp: val });
                                      }
                                    }}
                                    className="w-[68px] rounded border border-line bg-ink px-2 py-1 font-mono text-[12px] tabular-nums text-txt"
                                  />
                                  <span className="font-mono text-[10px] text-dim">dBm</span>
                                </div>
                              </td>
                              <td className="px-3 py-2">
                                <select
                                  value={hasOtb ? `otb:${p.otbId}` : isDirectLegacy ? `direct:${p.feederId}` : ''}
                                  aria-label={`OTB tujuan ${o.nama} PON ${p.no}`}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    if (!val) {
                                      onUpdatePort(o.id, p.no, {
                                        otbId: null,
                                        otbPortNo: null,
                                        feederId: null,
                                        cableId: null,
                                      });
                                    } else if (val.startsWith('otb:')) {
                                      const nextOtbId = Number(val.slice(4));
                                      const targetOtb = otbs.find((x) => x.id === nextOtbId);
                                      onUpdatePort(o.id, p.no, {
                                        otbId: nextOtbId,
                                        otbPortNo: targetOtb?.ports[0]?.no ?? 1,
                                        feederId: null,
                                        cableId: null,
                                      });
                                    } else if (val.startsWith('direct:')) {
                                      onUpdatePort(o.id, p.no, {
                                        otbId: null,
                                        otbPortNo: null,
                                        feederId: Number(val.slice(7)),
                                        cableId: null,
                                      });
                                    }
                                  }}
                                  className="w-full min-w-[148px] rounded border border-line bg-ink px-2 py-1 text-[12px] text-txt"
                                >
                                  <option value="">— belum dipakai —</option>
                                  {otbs.length > 0 && (
                                    <optgroup label="Via OTB (disarankan)">
                                      {otbs.map((b) => (
                                        <option key={b.id} value={`otb:${b.id}`}>
                                          {b.nama} ({b.tipeKonektor})
                                        </option>
                                      ))}
                                    </optgroup>
                                  )}
                                  {items.feeders.length > 0 && (
                                    <optgroup label="Langsung ke Feeder (tanpa OTB)">
                                      {items.feeders.map((f) => (
                                        <option key={f.id} value={`direct:${f.id}`}>
                                          {f.nama}
                                        </option>
                                      ))}
                                    </optgroup>
                                  )}
                                </select>
                              </td>
                              <td className="px-3 py-2">
                                {hasOtb && selectedOtb ? (
                                  <select
                                    value={p.otbPortNo ?? ''}
                                    aria-label={`Port OTB ${o.nama} PON ${p.no}`}
                                    onChange={(e) =>
                                      onUpdatePort(o.id, p.no, {
                                        otbPortNo:
                                          e.target.value === '' ? null : Number(e.target.value),
                                      })
                                    }
                                    className="w-full min-w-[130px] rounded border border-line bg-ink px-2 py-1 text-[12px] text-txt"
                                  >
                                    {selectedOtb.ports.map((op) => {
                                      const fd = feederById(items, op.feederId);
                                      const cb = items.cables.find((c) => c.id === op.cableId);
                                      const hint = fd
                                        ? ` · ${fd.nama}${cb ? ` (C${cb.coreId})` : ''}`
                                        : '';
                                      return (
                                        <option key={op.no} value={op.no}>
                                          P{op.no}
                                          {hint}
                                        </option>
                                      );
                                    })}
                                  </select>
                                ) : isDirectLegacy ? (
                                  <select
                                    value={p.cableId ?? ''}
                                    aria-label={`Core langsung ${o.nama} PON ${p.no}`}
                                    onChange={(e) =>
                                      onUpdatePort(o.id, p.no, {
                                        cableId:
                                          e.target.value === '' ? null : Number(e.target.value),
                                      })
                                    }
                                    className="w-full min-w-[130px] rounded border border-line bg-ink px-2 py-1 text-[12px] text-txt"
                                  >
                                    <option value="">— semua core —</option>
                                    {directCables.map((c) => (
                                      <option key={c.id} value={c.id}>
                                        Core {c.coreId} · {c.nama}
                                      </option>
                                    ))}
                                  </select>
                                ) : (
                                  <span className="text-[11px] text-dim">—</span>
                                )}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2">
                                {hasOtb ? (
                                  otbFeeder ? (
                                    <div className="flex items-center gap-1.5 text-[11.5px] text-txt">
                                      {otbCable && (
                                        <span
                                          className="h-3 w-3 shrink-0 rounded-[2px] border border-white/30"
                                          style={{ backgroundColor: otbCable.color }}
                                          title={otbCable.nama}
                                        />
                                      )}
                                      <span>
                                        {otbFeeder.nama}
                                        {otbCable
                                          ? ` · C${otbCable.coreId} ${otbCable.nama}`
                                          : ' · semua core'}
                                      </span>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={onOpenOtb}
                                      className="text-[11px] text-jingga hover:underline"
                                    >
                                      Belum ada feeder di OTB →
                                    </button>
                                  )
                                ) : isDirectLegacy && directFeeder ? (
                                  <span className="text-[11px] text-muted">
                                    {directFeeder.nama} (langsung)
                                  </span>
                                ) : (
                                  <span className="text-[11px] text-dim">—</span>
                                )}
                              </td>
                              <td className="px-4 py-2">
                                <input
                                  type="text"
                                  value={p.catatan}
                                  placeholder="Keterangan port…"
                                  aria-label={`Keterangan ${o.nama} PON ${p.no}`}
                                  onChange={(e) =>
                                    onUpdatePort(o.id, p.no, { catatan: e.target.value })
                                  }
                                  className="w-full min-w-[130px] rounded border border-line bg-ink px-2 py-1 text-[12px] text-txt placeholder:text-dim"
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
