import React from 'react';
import { FtthItems } from '../types/ftth';
import {
  boxFeeder,
  coreDipakai,
  dayaODP,
  feederById,
  feederOfTube,
  fmtDb,
  mutuDaya,
  rantaiTeks,
  totalNetworkMeters,
  tubeFeeder,
} from '../core/ftthLogic';

interface DashboardViewProps {
  items: FtthItems;
  onOpenDesign: () => void;
  onFocusFeeder: (feederId: number) => void;
  onFocusOdp: (boxId: number) => void;
  onOpenOdpInfo: (boxId: number) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  items,
  onOpenDesign,
  onFocusFeeder,
  onFocusOdp,
  onOpenOdpInfo,
}) => {
  const nCore = items.cables.length;
  const nPakai = items.cables.filter((c) => coreDipakai(items, c.id)).length;
  let portTotal = 0;
  let portPakai = 0;
  items.boxes.forEach((b) => {
    portTotal += b.numOutputs;
    portPakai +=
      items.connectors.filter((c) => c.boxId === b.id && c.portType === 'out').length +
      items.links.filter(
        (l) =>
          (l.aBoxId === b.id && l.aType === 'out') || (l.bBoxId === b.id && l.bType === 'out')
      ).length;
  });

  const oltCount = items.olts.length;
  const otbCount = (items.otbs || []).length;
  const oltPortsUsed = items.olts.reduce(
    (a, o) =>
      a +
      o.ports.filter(
        (p) => (p.otbId !== null && p.otbId !== undefined) || p.feederId !== null
      ).length,
    0
  );
  const totalJarak = totalNetworkMeters(items);
  const unusedCores = items.cables.filter((c) => !coreDipakai(items, c.id));

  if (items.cables.length === 0 && items.boxes.length === 0) {
    return (
      <section aria-label="Ringkasan jaringan" className="h-full overflow-y-auto bg-ink p-6 md:p-8">
        <div className="mx-auto max-w-4xl">
          <h1 className="font-display text-3xl font-bold text-txt">Ringkasan jaringan</h1>
          <p className="mt-1 text-[13px] text-muted">Lembar kerja masih kosong.</p>
          <div className="mt-8 rounded-xl border border-dashed border-line2 p-10 text-center">
            <h2 className="font-display text-xl font-bold text-txt">Mulai dari feeder</h2>
            <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-muted">
              Pasang kabel utama terlebih dahulu, letakkan splitter di sepanjang jalurnya, dan
              sambungkan core ke port ODP. Ringkasan ini akan terisi otomatis.
            </p>
            <button
              type="button"
              onClick={onOpenDesign}
              className="mt-5 rounded-lg bg-biru px-5 py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
            >
              Buka lembar kerja
            </button>
          </div>
        </div>
      </section>
    );
  }

  const kpis = [
    {
      label: 'OLT · OTB',
      value: `${oltCount} / ${otbCount}`,
      note: `${oltPortsUsed} port PON terpakai`,
      tone: '#12A594',
    },
    { label: 'Feeder', value: items.feeders.length, note: `${items.tubes.length} tube terpasang`, tone: '#D9455A' },
    { label: 'Core optik', value: nCore, note: `${nPakai} terpakai · ${nCore - nPakai} kosong`, tone: '#2F6BE0' },
    { label: 'ODP / Splitter', value: items.boxes.length, note: totalJarak > 0 ? `${totalJarak.toLocaleString('id-ID')} m total jalur` : 'Jalur belum berjarak', tone: '#E8862B' },
    { label: 'Splicing', value: items.connectors.length, note: `${items.links.length} jumper precon`, tone: '#1FA37A' },
    { label: 'Port drop', value: portTotal, note: `${portPakai} terpakai · ${portTotal - portPakai} bebas`, tone: '#8B5CF6' },
  ];

  return (
    <section aria-label="Ringkasan jaringan" className="h-full overflow-y-auto bg-ink p-5 md:p-8">
      <div className="mx-auto max-w-6xl space-y-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-txt">
              Ringkasan jaringan
            </h1>
            <p className="mt-1 font-mono text-[12px] text-muted">
              {items.feeders.length} feeder ·{' '}
              {totalJarak > 0
                ? `panjang total ${totalJarak.toLocaleString('id-ID')} m`
                : 'jalur belum berjarak'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenDesign}
            className="whitespace-nowrap rounded-lg bg-biru px-4 py-2 text-[12.5px] font-semibold text-white transition-opacity hover:opacity-90"
          >
            Kembali ke lembar kerja
          </button>
        </div>

        {/* KPI strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {kpis.map((k) => (
            <div key={k.label} className="rounded-xl border border-line bg-panel p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-muted">{k.label}</span>
                <span
                  className="h-2 w-2 rounded-[2px]"
                  style={{ backgroundColor: k.tone }}
                  aria-hidden="true"
                />
              </div>
              <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-txt">
                {k.value}
              </div>
              <div className="mt-1 text-[11px] text-dim">{k.note}</div>
            </div>
          ))}
        </div>

        {/* Two-column body */}
        <div className="grid gap-7 lg:grid-cols-2">
          {/* Left: Feeders + Unused cores */}
          <div className="space-y-6">
            <div>
              <div className="mb-3 flex items-center gap-3">
                <h2 className="font-display text-lg font-bold text-txt">Feeder &amp; Pita Core</h2>
                <div className="h-px flex-1 bg-line" />
              </div>
              <div className="overflow-x-auto rounded-xl border border-line bg-panel">
                <table className="w-full border-collapse text-left text-[12px]">
                  <thead>
                    <tr className="border-b border-line text-[10.5px] font-medium text-dim">
                      <th className="px-4 py-2.5">Tujuan</th>
                      <th className="px-3 py-2.5 text-right">Tube</th>
                      <th className="px-3 py-2.5 text-right">Core</th>
                      <th className="px-3 py-2.5">Terpakai</th>
                      <th className="px-4 py-2.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.feeders.map((f) => {
                      const tubes = tubeFeeder(items, f.id);
                      const cables = items.cables.filter((c) =>
                        tubes.some((t) => t.id === c.tubeId)
                      );
                      const used = cables.filter((c) => coreDipakai(items, c.id)).length;
                      const pct = cables.length ? Math.round((used / cables.length) * 100) : 0;
                      return (
                        <tr
                          key={f.id}
                          className="border-t border-line first:border-t-0 hover:bg-raise/40"
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2 font-semibold text-txt">
                              <span
                                className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                                style={{ backgroundColor: f.warna }}
                              />
                              <span>{f.nama}</span>
                            </div>
                            {/* Signature Pita Core visualization */}
                            <div className="mt-2 flex flex-wrap gap-[3px]">
                              {cables.map((c) => {
                                const dipakai = coreDipakai(items, c.id);
                                return (
                                  <span
                                    key={c.id}
                                    title={`Core ${c.coreId} — ${c.nama}${dipakai ? ' (terpakai)' : ' (kosong)'}`}
                                    className={`relative block h-[15px] w-[13px] rounded-[2px] border border-white/25 ${
                                      dipakai ? 'opacity-100' : 'opacity-25'
                                    }`}
                                    style={{ backgroundColor: c.color }}
                                  >
                                    {dipakai && (
                                      <span className="absolute bottom-[2px] left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-white" />
                                    )}
                                  </span>
                                );
                              })}
                            </div>
                          </td>
                          <td className="px-3 py-3 text-right font-mono tabular-nums text-muted">
                            {tubes.length}
                          </td>
                          <td className="px-3 py-3 text-right font-mono tabular-nums text-muted">
                            {cables.length}
                          </td>
                          <td className="px-3 py-3">
                            <div className="h-1.5 min-w-[68px] overflow-hidden rounded-full bg-raise">
                              <div
                                className={`h-full rounded-full ${
                                  pct >= 80 ? 'bg-jingga' : 'bg-hijau'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <div className="mt-1 font-mono text-[10px] tabular-nums text-dim">
                              {used}/{cables.length} · {pct}%
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => onFocusFeeder(f.id)}
                              className="whitespace-nowrap rounded-md bg-raise px-2.5 py-1 text-[11px] font-medium text-txt transition-colors hover:bg-biru hover:text-white"
                            >
                              Buka
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <div className="mb-3 flex items-center gap-3">
                <h2 className="font-display text-lg font-bold text-txt">Core belum terpakai</h2>
                <div className="h-px flex-1 bg-line" />
              </div>
              <div className="overflow-x-auto rounded-xl border border-line bg-panel">
                {unusedCores.length === 0 ? (
                  <p className="px-4 py-6 text-center text-[12px] text-dim">
                    Semua core sudah tersambung pada splice.
                  </p>
                ) : (
                  <table className="w-full border-collapse text-left text-[12px]">
                    <thead>
                      <tr className="border-b border-line text-[10.5px] font-medium text-dim">
                        <th className="px-4 py-2.5">Feeder</th>
                        <th className="px-3 py-2.5">Tube</th>
                        <th className="px-4 py-2.5">Core kosong</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.tubes.map((t) => {
                        const sisa = unusedCores.filter((c) => c.tubeId === t.id);
                        if (!sisa.length) return null;
                        const fd = feederOfTube(items, t);
                        return (
                          <tr
                            key={t.id}
                            className="border-t border-line first:border-t-0 hover:bg-raise/40"
                          >
                            <td className="px-4 py-2.5 text-txt">{fd?.nama || '—'}</td>
                            <td className="px-3 py-2.5">
                              <span className="flex items-center gap-2 text-muted">
                                <span
                                  className="h-2.5 w-2.5 rounded-[2px]"
                                  style={{ backgroundColor: t.warna }}
                                />
                                {t.nama}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 font-mono tabular-nums text-txt">
                              {sisa.map((c) => `${c.coreId} (${c.nama})`).join(', ')}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>

          {/* Right: Splitter / ODP summary */}
          <div>
            <div className="mb-3 flex items-center gap-3">
              <h2 className="font-display text-lg font-bold text-txt">ODP &amp; Daya Optik</h2>
              <div className="h-px flex-1 bg-line" />
            </div>
            <div className="overflow-x-auto rounded-xl border border-line bg-panel">
              {items.boxes.length === 0 ? (
                <p className="px-4 py-6 text-center text-[12px] text-dim">
                  Belum ada splitter di jalur.
                </p>
              ) : (
                <table className="w-full border-collapse text-left text-[12px]">
                  <thead>
                    <tr className="border-b border-line text-[10.5px] font-medium text-dim">
                      <th className="px-4 py-2.5">Nama ODP</th>
                      <th className="px-3 py-2.5">Rantai</th>
                      <th className="px-3 py-2.5">Port</th>
                      <th className="px-3 py-2.5">Daya min</th>
                      <th className="px-4 py-2.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.boxes.map((b) => {
                      const fd = feederById(items, b.feederId);
                      const orderNo = boxFeeder(items, b.feederId).indexOf(b) + 1;
                      const usedOut =
                        items.connectors.filter((c) => c.boxId === b.id && c.portType === 'out')
                          .length +
                        items.links.filter(
                          (l) =>
                            (l.aBoxId === b.id && l.aType === 'out') ||
                            (l.bBoxId === b.id && l.bType === 'out')
                        ).length;
                      const pct = b.numOutputs ? Math.round((usedOut / b.numOutputs) * 100) : 0;
                      const pw = dayaODP(items, b);
                      const mt = pw.ok ? mutuDaya(items, pw.dayaMin) : null;

                      return (
                        <tr
                          key={b.id}
                          className="border-t border-line first:border-t-0 hover:bg-raise/40"
                        >
                          <td className="px-4 py-3">
                            <div className="whitespace-nowrap font-semibold text-txt">
                              {b.nama || `ODP-${orderNo > 0 ? orderNo : 1}`}
                            </div>
                            <div className="mt-0.5 text-[10.5px] text-dim">
                              {fd?.nama || 'Tanpa feeder'}
                              {b.alamat ? ` · ${b.alamat}` : ''}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 font-mono text-[11px] text-muted">
                            {rantaiTeks(b)}
                          </td>
                          <td className="px-3 py-3">
                            <div className="h-1.5 min-w-[56px] overflow-hidden rounded-full bg-raise">
                              <div
                                className={`h-full rounded-full ${
                                  pct >= 80 ? 'bg-jingga' : 'bg-hijau'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <div className="mt-1 font-mono text-[10px] tabular-nums text-dim">
                              {usedOut}/{b.numOutputs}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 font-mono text-[11px] tabular-nums">
                            {pw.ok && mt ? (
                              <div style={{ color: mt.warnaHex }}>
                                <div className="font-semibold">{fmtDb(pw.dayaMin)} dBm</div>
                                <div className="text-[10px] opacity-85">{mt.nama}</div>
                              </div>
                            ) : (
                              <span className="text-dim">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => onOpenOdpInfo(b.id)}
                                className="whitespace-nowrap rounded-md bg-raise px-2.5 py-1 text-[11px] font-medium text-txt hover:bg-raise2"
                              >
                                Info
                              </button>
                              <button
                                type="button"
                                onClick={() => onFocusOdp(b.id)}
                                className="whitespace-nowrap rounded-md bg-raise px-2.5 py-1 text-[11px] font-medium text-txt hover:bg-biru hover:text-white"
                              >
                                Fokus
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
