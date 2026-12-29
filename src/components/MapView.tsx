import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LocateFixed, Maximize2, Minus, Plus, Download, ExternalLink } from 'lucide-react';
import { FtthItems, MAP_LAYERS, MapLayerId } from '../types/ftth';
import {
  feederById,
  fmtJarak,
  generateKml,
  jarakMeterGeo,
  noODP,
  odpBerkoordinat,
  rantaiTeks,
} from '../core/ftthLogic';
import { triggerDownload } from '../core/storage';

interface MapViewProps {
  items: FtthItems;
  projectName: string | null;
  onOpenOdpInfo: (boxId: number) => void;
  onNotify: (text: string, tone?: 'info' | 'warn' | 'ok' | 'err') => void;
}

const TILE_SIZE = 256;

function lon2px(lon: number, z: number) {
  return ((lon + 180) / 360) * Math.pow(2, z) * TILE_SIZE;
}
function lat2px(lat: number, z: number) {
  const r = (lat * Math.PI) / 180;
  return (
    ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) *
    Math.pow(2, z) *
    TILE_SIZE
  );
}
function px2lon(x: number, z: number) {
  return (x / (Math.pow(2, z) * TILE_SIZE)) * 360 - 180;
}
function px2lat(y: number, z: number) {
  const n = Math.PI - (2 * Math.PI * y) / (Math.pow(2, z) * TILE_SIZE);
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
}
function tileUrl(tpl: string, z: number, x: number, y: number) {
  return tpl.replace('{z}', String(z)).replace('{x}', String(x)).replace('{y}', String(y));
}

export const MapView: React.FC<MapViewProps> = ({
  items,
  projectName,
  onOpenOdpInfo,
  onNotify,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 800, h: 520 });
  const [layer, setLayer] = useState<MapLayerId>('hibrida');
  const [zoom, setZoom] = useState(15);
  const [center, setCenter] = useState({ lat: -4.797, lng: 105.454 });
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [gps, setGps] = useState<{ lat: number; lng: number; acc: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState('GPS belum dinyalakan.');
  const dragRef = useRef<{ x: number; y: number; lat: number; lng: number } | null>(null);

  const coords = useMemo(() => odpBerkoordinat(items), [items]);
  const layerCfg = MAP_LAYERS[layer];

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const upd = () => {
      const r = el.getBoundingClientRect();
      setSize({ w: Math.max(240, r.width), h: Math.max(240, r.height) });
    };
    upd();
    const ro = new ResizeObserver(upd);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fitAll = () => {
    if (!coords.length) return;
    const laMin = Math.min(...coords.map((o) => o.lat));
    const laMax = Math.max(...coords.map((o) => o.lat));
    const lnMin = Math.min(...coords.map((o) => o.lng));
    const lnMax = Math.max(...coords.map((o) => o.lng));
    setCenter({ lat: (laMin + laMax) / 2, lng: (lnMin + lnMax) / 2 });
    if (laMin === laMax && lnMin === lnMax) {
      setZoom(Math.min(layerCfg.maksZ, 16));
      return;
    }
    let z = layerCfg.maksZ;
    while (z > 3) {
      const w = Math.abs(lon2px(lnMax, z) - lon2px(lnMin, z));
      const h = Math.abs(lat2px(laMin, z) - lat2px(laMax, z));
      if (w < size.w - 120 && h < size.h - 120) break;
      z--;
    }
    setZoom(Math.min(layerCfg.maksZ, Math.max(3, z)));
  };

  useEffect(() => {
    fitAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coords.length]);

  const handleLayerChange = (next: MapLayerId) => {
    setLayer(next);
    const maxZ = MAP_LAYERS[next].maksZ;
    setZoom((z) => Math.min(z, maxZ));
  };

  const adjustZoom = (delta: number) => {
    setZoom((z) => Math.min(layerCfg.maksZ, Math.max(3, z + delta)));
  };

  const locateGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Perangkat ini tidak mendukung GPS.');
      return;
    }
    setGpsStatus('Mencari posisi GPS…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const cur = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          acc: Math.round(pos.coords.accuracy || 0),
        };
        setGps(cur);
        setCenter({ lat: cur.lat, lng: cur.lng });
        setZoom((z) => Math.min(layerCfg.maksZ, Math.max(z, 16)));
        setGpsStatus(
          `Posisi Anda: ${cur.lat.toFixed(6)}, ${cur.lng.toFixed(6)} · ketelitian ±${cur.acc} m`
        );
      },
      (err) => {
        setGpsStatus(`Gagal membaca GPS: ${err.message}`);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  };

  const handleExportKml = () => {
    if (!coords.length) {
      onNotify('Belum ada ODP yang memiliki koordinat.', 'warn');
      return;
    }
    const kml = generateKml(items, projectName);
    const file = `${(projectName || 'odp').replace(/[^\w-]+/g, '_')}.kml`;
    triggerDownload(file, kml, 'application/vnd.google-earth.kml+xml');
    onNotify(`Berkas KML diekspor (${coords.length} ODP). Impor ke Google My Maps untuk membuka di ponsel.`, 'ok');
  };

  const cx = lon2px(center.lng, zoom);
  const cy = lat2px(center.lat, zoom);
  const left = cx - size.w / 2;
  const top = cy - size.h / 2;
  const toScreen = (lat: number, lng: number) => ({
    x: lon2px(lng, zoom) - left,
    y: lat2px(lat, zoom) - top,
  });

  const nTiles = Math.pow(2, zoom);
  const x0 = Math.floor(left / TILE_SIZE);
  const x1 = Math.floor((left + size.w) / TILE_SIZE);
  const y0 = Math.floor(top / TILE_SIZE);
  const y1 = Math.floor((top + size.h) / TILE_SIZE);

  const tiles: { key: string; url: string; overlay?: string; left: number; top: number }[] = [];
  for (let ty = y0; ty <= y1; ty++) {
    if (ty < 0 || ty >= nTiles) continue;
    for (let tx = x0; tx <= x1; tx++) {
      const wx = ((tx % nTiles) + nTiles) % nTiles;
      tiles.push({
        key: `${layer}-${zoom}-${wx}-${ty}`,
        url: tileUrl(layerCfg.url, zoom, wx, ty),
        overlay: layerCfg.lapis2 ? tileUrl(layerCfg.lapis2, zoom, wx, ty) : undefined,
        left: tx * TILE_SIZE - left,
        top: ty * TILE_SIZE - top,
      });
    }
  }

  const orderedList = useMemo(() => {
    const base = coords.map((o) => ({
      ...o,
      dist: gps ? jarakMeterGeo(gps, o) : null,
    }));
    if (gps) {
      base.sort((a, b) => (a.dist ?? 0) - (b.dist ?? 0));
    }
    return base;
  }, [coords, gps]);

  const handlePointerDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    dragRef.current = { x: e.clientX, y: e.clientY, lat: center.lat, lng: center.lng };
  };

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    const ncx = lon2px(dragRef.current.lng, zoom) - dx;
    const ncy = lat2px(dragRef.current.lat, zoom) - dy;
    setCenter({ lat: px2lat(ncy, zoom), lng: px2lon(ncx, zoom) });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  return (
    <section aria-label="Peta lokasi ODP" className="flex h-full flex-col bg-ink">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-panel px-3 py-2">
        <button
          type="button"
          onClick={locateGps}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-md bg-raise px-3 py-1.5 text-[12px] font-medium text-txt hover:bg-raise2"
        >
          <LocateFixed className="h-3.5 w-3.5 text-biru" />
          Posisi saya (GPS)
        </button>
        <button
          type="button"
          onClick={fitAll}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-md bg-raise px-3 py-1.5 text-[12px] font-medium text-txt hover:bg-raise2"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          Muat semua ODP
        </button>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => adjustZoom(-1)}
            aria-label="Perkecil peta"
            className="grid h-8 w-8 place-items-center rounded-md bg-raise text-txt hover:bg-raise2"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => adjustZoom(1)}
            aria-label="Perbesar peta"
            className="grid h-8 w-8 place-items-center rounded-md bg-raise text-txt hover:bg-raise2"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="flex items-center gap-1.5">
          <label htmlFor="mapLayerSel" className="text-[11px] text-dim">
            Tampilan
          </label>
          <select
            id="mapLayerSel"
            value={layer}
            onChange={(e) => handleLayerChange(e.target.value as MapLayerId)}
            className="rounded-md border border-line bg-ink px-2 py-1.5 text-[12px] text-txt"
          >
            {(Object.keys(MAP_LAYERS) as MapLayerId[]).map((k) => (
              <option key={k} value={k}>
                {MAP_LAYERS[k].nama}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={handleExportKml}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-md bg-raise px-3 py-1.5 text-[12px] font-medium text-txt hover:bg-raise2"
        >
          <Download className="h-3.5 w-3.5 text-hijau" />
          Ekspor KML
        </button>
        <span className="ml-auto font-mono text-[10.5px] tabular-nums text-muted">
          {coords.length} dari {items.boxes.length} ODP · {layerCfg.nama} · z{zoom}
        </span>
      </div>

      {/* Main split */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Map viewport */}
        <div
          ref={canvasRef}
          onMouseDown={handlePointerDown}
          onMouseMove={handlePointerMove}
          onMouseUp={handlePointerUp}
          onMouseLeave={handlePointerUp}
          onWheel={(e) => {
            e.preventDefault();
            adjustZoom(e.deltaY < 0 ? 1 : -1);
          }}
          className="relative min-h-[280px] flex-1 cursor-grab overflow-hidden bg-[#1e2630] active:cursor-grabbing"
        >
          {/* Keyed tiles for smooth flicker-free dragging */}
          <div className="pointer-events-none absolute inset-0">
            {tiles.map((t) => (
              <React.Fragment key={t.key}>
                <img
                  src={t.url}
                  alt=""
                  referrerPolicy="no-referrer"
                  draggable={false}
                  style={{ left: t.left, top: t.top, width: TILE_SIZE, height: TILE_SIZE }}
                  className="absolute select-none object-cover"
                />
                {t.overlay && (
                  <img
                    src={t.overlay}
                    alt=""
                    referrerPolicy="no-referrer"
                    draggable={false}
                    style={{ left: t.left, top: t.top, width: TILE_SIZE, height: TILE_SIZE }}
                    className="absolute select-none object-cover"
                  />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Empty state overlay */}
          {coords.length === 0 && (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-6">
              <div className="max-w-sm rounded-xl border border-line2 bg-panel/95 p-5 text-center">
                <h2 className="font-display text-lg font-bold text-txt">
                  Belum ada koordinat ODP
                </h2>
                <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
                  Klik kepala kotak ODP di Lembar Kerja, lalu isi koordinat atau tempel tautan
                  Google Maps agar titiknya tampil di peta ini.
                </p>
              </div>
            </div>
          )}

          {/* ODP markers */}
          {coords.map((o) => {
            const p = toScreen(o.lat, o.lng);
            if (p.x < -50 || p.x > size.w + 50 || p.y < -50 || p.y > size.h + 50) return null;
            const f = feederById(items, o.box.feederId);
            const warna = f ? f.warna : '#2F6BE0';
            const selected = selectedId === o.box.id;
            const dist = gps ? jarakMeterGeo(gps, o) : null;
            return (
              <button
                key={o.box.id}
                type="button"
                onClick={() => {
                  setSelectedId(o.box.id);
                  setCenter({ lat: o.lat, lng: o.lng });
                }}
                style={{ left: p.x, top: p.y }}
                className="group absolute z-20 flex -translate-x-1/2 -translate-y-full flex-col items-center gap-1"
                title={noODP(items, o.box)}
              >
                <span
                  className={`block rounded-full rounded-bl-none border-2 border-white shadow-md transition-transform -rotate-45 ${
                    selected ? 'h-5 w-5 scale-110' : 'h-4 w-4 group-hover:scale-110'
                  }`}
                  style={{ backgroundColor: warna }}
                />
                <span
                  className={`whitespace-nowrap rounded px-1.5 py-0.5 font-mono text-[10px] font-medium text-white shadow ${
                    selected ? 'bg-biru' : 'bg-ink/90'
                  }`}
                >
                  {noODP(items, o.box)}
                  {dist !== null ? ` · ${fmtJarak(dist)}` : ''}
                </span>
              </button>
            );
          })}

          {/* Technician GPS dot */}
          {gps && (() => {
            const p = toScreen(gps.lat, gps.lng);
            return (
              <div
                style={{ left: p.x, top: p.y }}
                className="pointer-events-none absolute z-30 grid h-5 w-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-biru bg-biru/35"
              >
                <span className="h-2 w-2 rounded-full bg-biru" />
              </div>
            );
          })()}

          <div className="pointer-events-none absolute bottom-1.5 right-2 z-20 rounded bg-ink/70 px-2 py-0.5 text-[10px] text-white/80">
            {layerCfg.kredit}
          </div>
        </div>

        {/* Sidebar list */}
        <aside className="flex max-h-[260px] w-full shrink-0 flex-col border-t border-line bg-panel lg:max-h-none lg:w-[300px] lg:border-l lg:border-t-0">
          <div className="border-b border-line px-4 py-3">
            <h2 className="text-[11px] font-semibold text-dim">
              {gps ? 'ODP terdekat dari Anda' : 'Daftar ODP berkoordinat'}
            </h2>
            <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{gpsStatus}</p>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {orderedList.length === 0 ? (
              <p className="py-6 text-center text-[12px] text-dim">
                Belum ada ODP berkoordinat.
              </p>
            ) : (
              orderedList.map((o, idx) => {
                const fd = feederById(items, o.box.feederId);
                const routeHref = `https://www.google.com/maps/dir/?api=1&destination=${o.lat},${o.lng}`;
                return (
                  <div
                    key={o.box.id}
                    className={`rounded-lg border p-2.5 transition-colors ${
                      selectedId === o.box.id
                        ? 'border-biru bg-raise/70'
                        : 'border-line bg-ink hover:bg-raise/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(o.box.id);
                          setCenter({ lat: o.lat, lng: o.lng });
                        }}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] text-dim">{idx + 1}.</span>
                          <span className="truncate text-[12.5px] font-semibold text-txt">
                            {noODP(items, o.box)}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate font-mono text-[10px] text-dim">
                          {fd ? `${fd.nama} · ` : ''}
                          {rantaiTeks(o.box)}
                        </div>
                        {o.box.alamat && (
                          <div className="mt-0.5 truncate text-[11px] text-muted">
                            {o.box.alamat}
                          </div>
                        )}
                      </button>
                      {o.dist !== null && (
                        <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-hijau">
                          {fmtJarak(o.dist)}
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex items-center gap-1.5">
                      <a
                        href={routeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded bg-raise px-2 py-1 text-[11px] font-medium text-txt hover:bg-biru hover:text-white"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Rute
                      </a>
                      <button
                        type="button"
                        onClick={() => onOpenOdpInfo(o.box.id)}
                        className="rounded bg-raise px-2 py-1 text-[11px] font-medium text-txt hover:bg-raise2"
                      >
                        Info jalur
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>
      </div>
    </section>
  );
};
