import {
  DEFAULT_OPT,
  FEEDER_WARNA,
  JumperLink,
  OdpBox,
  OltDevice,
  OtbDevice,
  OpticalConfig,
  ProjectPayload,
  RUGI_SPLITTER,
  RatioColor,
  SpliceConnector,
  SplitterStage,
  Tube,
  WARNA_LAIN,
  WARNA_RASIO,
  CableCore,
  Feeder,
  FtthItems,
  IdCounters,
} from '../types/ftth';

export const WORLD_INFINITY = 1_000_000;
export const ODP_SPACING = 350;
export const CUT_GAP = 60;
export const PORT_SIZE = 18;
export const HEADER_H = 35;
export const BOX_H = 110;
export const ODP_CORRIDOR_GAP = 76;
export const ODP_TOP_PAD = 56;
export const BAND_BOTTOM_PAD = 34;
export const MIN_GAP = 34;
export const SNAP = 5;
export const CORE_W = 5;
export const RASIO_BAWAAN = 4;
export const SPLICE_GAP = 14;
export const STRAIGHT_TOL = 60;
export const LANE_OFF = 20;
export const LINK_LANE = 26;
export const MARGIN_KIRI = 90;
export const EKOR_KANAN = 260;
export const LEBAR_BLOK = 46;
export const PAD_RINGKAS = 7;
export const SELA_GRUP = 8;

const LANGKAH_TAHAP = [0, 0.34, -0.28, 0.6, -0.48];

export interface FreePort {
  tahap: number;
  port: number;
  label: string;
}

export interface PortGroup {
  tahap: number;
  ring: boolean;
  r: number;
  x0: number;
  x1: number;
  n: number;
}

export interface PortLayout {
  pos: number[];
  grup: PortGroup[];
  lebar: number;
  pitchN: number;
}

export interface LaneEntry {
  feeder: Feeder;
  tube?: Tube;
  y: number;
  lipat?: boolean;
  lipatFeeder?: boolean;
  atas?: number;
  bawah?: number;
}

export interface RibbonBand {
  feeder: Feeder;
  atas: number;
  bawah: number;
}

export interface LayoutResult {
  map: Record<number, number | null>;
  lajur: LaneEntry[];
  pita: RibbonBand[];
  pitch: number;
}

export interface Segment {
  x1: number;
  x2: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface CoordParseResult {
  ok: boolean;
  nilai?: string | null;
  pesan?: string;
}

export interface PowerLineItem {
  label: string;
  nilai: number;
  satuan?: string;
  jenis: 'awal' | 'konektor' | 'serat' | 'splice' | 'splitter' | 'cadangan';
}

export interface PortPowerInfo {
  idx: number;
  label: string;
  tahap: number;
  r: number | null;
  masuk: number | null;
  daya: number | null;
}

export interface OdpPowerResult {
  ok: boolean;
  alasan?: string;
  rinci: PowerLineItem[];
  rinciKeluar: PowerLineItem[];
  dayaMasuk: number;
  dayaKeluar: number;
  jarak: number;
  tahapMasuk: number | null;
  dayaTahap: (number | null)[];
  port: PortPowerInfo[];
  dayaMin: number;
  dayaMaks: number;
  rekap: Record<string, number>;
  rugiTotal: number;
}

export type SupplyStep =
  | { jenis: 'putus'; box: OdpBox }
  | { jenis: 'putar'; box: OdpBox }
  | { jenis: 'pangkal'; box: OdpBox; kabel: CableCore; feeder: Feeder | null; sebab: null }
  | {
      jenis: 'buntu';
      box: OdpBox;
      kabel: CableCore;
      feeder: Feeder | null;
      sebab: 'dipakai-splitter' | null;
    }
  | { jenis: 'lompat'; box: OdpBox; kabel: CableCore; asalBox: OdpBox; asalConn: SpliceConnector }
  | {
      jenis: 'jumper';
      box: OdpBox;
      link: JumperLink;
      asalBox: OdpBox | undefined;
      asalPort: { boxId: number; tipe: 'in' | 'out'; idx: number };
    };

export interface DownstreamItem {
  box: OdpBox;
  dariPort: number;
  link?: JumperLink;
  kabel?: CableCore;
  kePort: 'in' | 'out';
  kePortIdx?: number;
}

export function cloneItems(items: FtthItems): FtthItems {
  return JSON.parse(JSON.stringify(items)) as FtthItems;
}

export function getOptConfig(items: FtthItems): OpticalConfig {
  return {
    ...DEFAULT_OPT,
    ...(items.opt || {}),
  };
}

export function feederById(items: FtthItems, id: number | null | undefined): Feeder | null {
  if (id === null || id === undefined) return null;
  return items.feeders.find((f) => f.id === id) || null;
}

export function tubeOf(items: FtthItems, cable: CableCore | undefined | null): Tube | null {
  if (!cable) return null;
  return items.tubes.find((t) => t.id === cable.tubeId) || null;
}

export function feederOfTube(items: FtthItems, tube: Tube | null | undefined): Feeder | null {
  if (!tube) return null;
  return items.feeders.find((f) => f.id === tube.feederId) || null;
}

export function feederOfCable(items: FtthItems, cable: CableCore | undefined | null): Feeder | null {
  return feederOfTube(items, tubeOf(items, cable));
}

export function anakFeeder(items: FtthItems, id: number): Feeder[] {
  return items.feeders.filter((f) => f.indukId === id);
}

export function tubeFeeder(items: FtthItems, fid: number): Tube[] {
  return items.tubes.filter((t) => t.feederId === fid);
}

export function boxFeeder(items: FtthItems, fid: number | null | undefined): OdpBox[] {
  return items.boxes.filter((b) => b.feederId === fid);
}

export function cablesInFeeder(items: FtthItems, fid: number): CableCore[] {
  const tids = new Set(tubeFeeder(items, fid).map((t) => t.id));
  return items.cables.filter((c) => tids.has(c.tubeId));
}

export function ensureFeedersAndMigration(items: FtthItems, counters?: IdCounters): FtthItems {
  const feeders = Array.isArray(items.feeders) ? items.feeders : [];
  items.feeders = feeders.map((f) => ({
    ...f,
    indukId: f.indukId ?? null,
    joinJarak: f.joinJarak ?? 0,
    peta: Array.isArray(f.peta) ? f.peta : [],
  }));
  items.tubes = Array.isArray(items.tubes) ? items.tubes : [];
  items.cables = Array.isArray(items.cables) ? items.cables : [];
  items.boxes = Array.isArray(items.boxes) ? items.boxes : [];
  items.connectors = Array.isArray(items.connectors) ? items.connectors : [];
  items.links = Array.isArray(items.links) ? items.links : [];
  items.gaps = Array.isArray(items.gaps) ? items.gaps : [];
  items.olts = Array.isArray(items.olts) ? items.olts : [];
  items.otbs = Array.isArray(items.otbs) ? items.otbs : [];
  items.opt = getOptConfig(items);
  items.skalaJarak = items.skalaJarak || 'padat';
  items.tampilODP = items.tampilODP || 'lengkap';
  if (items.feederAktif === undefined) items.feederAktif = null;

  // Migrate OTBs
  items.otbs.forEach((b) => {
    const cap = Math.max(1, Number(b.kapasitas) || (b.ports?.length || 12));
    b.kapasitas = cap;
    b.tipeKonektor = b.tipeKonektor || 'SC/APC';
    b.lokasi = b.lokasi || '';
    b.ports = (Array.isArray(b.ports) ? b.ports : []).map((p, i) => ({
      no: p.no || i + 1,
      feederId: p.feederId ?? null,
      cableId: p.cableId ?? null,
      catatan: p.catatan || '',
    }));
    while (b.ports.length < cap) {
      b.ports.push({
        no: b.ports.length + 1,
        feederId: null,
        cableId: null,
        catatan: '',
      });
    }
    b.ports.length = cap;
  });

  // Migrate OLTs (per-port sfp, catatan, and optional OTB link)
  items.olts.forEach((o) => {
    const legacy = (o as unknown as { sfp?: number }).sfp;
    if (o.sfpBawaan === undefined) o.sfpBawaan = legacy !== undefined ? legacy : 5;
    o.ports = (o.ports || []).map((p, i) => ({
      no: p.no || i + 1,
      otbId: p.otbId ?? null,
      otbPortNo: p.otbPortNo ?? null,
      feederId: p.feederId ?? null,
      cableId: p.cableId ?? null,
      sfp: p.sfp !== undefined ? p.sfp : o.sfpBawaan,
      catatan: p.catatan || '',
    }));
  });

  // Migrate orphan tubes to default feeder
  const yatim = items.tubes.filter((t) => t.feederId === undefined || t.feederId === null);
  if (yatim.length) {
    let f = items.feeders[0];
    if (!f) {
      const nextId = counters ? counters.feeder++ : Math.max(0, ...items.feeders.map((x) => x.id + 1));
      f = {
        id: nextId,
        nama: 'Feeder 1',
        warna: FEEDER_WARNA[0],
        lipat: false,
        sembunyi: false,
        indukId: null,
        joinJarak: 0,
        peta: [],
      };
      items.feeders.push(f);
    }
    yatim.forEach((t) => {
      t.feederId = f.id;
    });
  }

  // Migrate legacy items.gaps -> box.feederId + box.jarak
  if (items.boxes.length) {
    const needMig = items.boxes.some((b) => b.feederId === undefined || b.jarak === undefined);
    if (needMig) {
      const fid = items.feeders.length ? items.feeders[0].id : null;
      items.boxes.forEach((b, i) => {
        if (b.feederId === undefined) b.feederId = fid;
        if (b.jarak === undefined) {
          b.jarak = i === 0 ? 0 : items.gaps[i - 1] || ODP_SPACING;
        }
      });
      items.gaps = [];
    }
  } else {
    items.gaps = [];
  }

  // Validate active feeder filter
  if (
    items.feederAktif !== null &&
    !items.feeders.some((f) => f.id === items.feederAktif)
  ) {
    items.feederAktif = null;
  }

  return items;
}

export function skalaPx(items: FtthItems, meters: number): number {
  const v = Math.max(0, meters || 0);
  if (items.skalaJarak === 'seragam') return 340;
  if (items.skalaJarak === 'padat') return 60 + 220 * Math.log10(1 + v / 120);
  return v;
}

export function xMulaiFeeder(items: FtthItems, f: Feeder | null | undefined, aman = 0): number {
  if (!f) return -WORLD_INFINITY;
  if (aman > 12 || f.indukId === null || f.indukId === undefined) return MARGIN_KIRI;
  const induk = feederById(items, f.indukId);
  if (!induk) return MARGIN_KIRI;
  const pangkal = xMulaiFeeder(items, induk, aman + 1);
  return (pangkal === -WORLD_INFINITY ? MARGIN_KIRI : pangkal) + skalaPx(items, f.joinJarak);
}

export function xMulaiCable(items: FtthItems, cable: CableCore): number {
  return xMulaiFeeder(items, feederOfCable(items, cable));
}

export function feederUrut(items: FtthItems): (Feeder & { _dalam: number })[] {
  const hasil: (Feeder & { _dalam: number })[] = [];
  const sudah = new Set<number>();
  const turun = (f: Feeder, dalam: number) => {
    if (sudah.has(f.id) || dalam > 12) return;
    sudah.add(f.id);
    hasil.push({ ...f, _dalam: dalam });
    anakFeeder(items, f.id).forEach((a) => turun(a, dalam + 1));
  };
  items.feeders
    .filter((f) => f.indukId === null || f.indukId === undefined || !feederById(items, f.indukId))
    .forEach((f) => turun(f, 0));
  items.feeders.forEach((f) => {
    if (!sudah.has(f.id)) turun(f, 0);
  });
  return hasil;
}

export function feederLolos(items: FtthItems, f: Feeder | null | undefined): boolean {
  if (!f) return false;
  if (items.feederAktif === null || items.feederAktif === undefined) return true;
  if (!items.feeders.some((x) => x.id === items.feederAktif)) return true;
  return f.id === items.feederAktif;
}

export function boxTampil(items: FtthItems, box: OdpBox): boolean {
  const f = feederById(items, box.feederId);
  if (f && f.sembunyi) return false;
  if (items.feederAktif === null || items.feederAktif === undefined) return true;
  if (!items.feeders.some((x) => x.id === items.feederAktif)) return true;
  return box.feederId === items.feederAktif;
}

export function coreTampil(items: FtthItems, cable: CableCore): boolean {
  const t = tubeOf(items, cable);
  if (!t) return false;
  const f = feederOfTube(items, t);
  if (!feederLolos(items, f)) return false;
  if (f && (f.sembunyi || f.lipat)) return false;
  return !t.sembunyi && !t.lipat;
}

export function corePitch(items: FtthItems): number {
  let n = items.cables.filter((c) => coreTampil(items, c)).length;
  items.feeders.forEach((f) => {
    if (f.sembunyi || !feederLolos(items, f)) return;
    if (f.lipat) {
      n += 1;
      return;
    }
    n += tubeFeeder(items, f.id).filter((t) => t.lipat && !t.sembunyi).length;
  });
  if (n <= 6) return 35;
  if (n <= 12) return 26;
  if (n <= 20) return 20;
  return 16;
}

export function feederTopReserve(items: FtthItems, f: Feeder): number {
  const hasOdps = boxFeeder(items, f.id).length > 0;
  if (hasOdps) return BOX_H + ODP_CORRIDOR_GAP + ODP_TOP_PAD;
  if (f.lipat) return 48;
  const visibleTubes = tubeFeeder(items, f.id).filter((t) => !t.sembunyi);
  const firstFolded = visibleTubes.length > 0 && visibleTubes[0].lipat;
  return firstFolded ? 64 : 52;
}

export function hitungLayout(items: FtthItems): LayoutResult {
  const pitch = corePitch(items);
  const map: Record<number, number | null> = {};
  const lajur: LaneEntry[] = [];
  const pita: RibbonBand[] = [];
  let y = items.baseCableY || 260;
  let visibleIdx = 0;

  for (const f of feederUrut(items)) {
    const tubeF = tubeFeeder(items, f.id);
    const kabelF = items.cables.filter((c) => tubeF.some((t) => t.id === c.tubeId));

    if (f.sembunyi || !feederLolos(items, f)) {
      kabelF.forEach((c) => {
        map[c.id] = null;
      });
      continue;
    }

    const topReserve = feederTopReserve(items, f);
    if (visibleIdx === 0) {
      y = Math.max(items.baseCableY || 260, topReserve + 24);
    } else {
      y += BAND_BOTTOM_PAD + topReserve;
    }
    visibleIdx += 1;

    if (f.lipat) {
      kabelF.forEach((c) => {
        map[c.id] = y;
      });
      lajur.push({ feeder: f, y, lipatFeeder: true });
      pita.push({ feeder: f, atas: y, bawah: y });
      continue;
    }

    const atasPita = y;
    for (const t of tubeF) {
      if (t.sembunyi) {
        items.cables.forEach((c) => {
          if (c.tubeId === t.id) map[c.id] = null;
        });
        continue;
      }
      if (t.lipat) {
        items.cables.forEach((c) => {
          if (c.tubeId === t.id) map[c.id] = y;
        });
        lajur.push({ feeder: f, tube: t, y, lipat: true });
        y += pitch + 10;
      } else {
        const isi = items.cables.filter((c) => c.tubeId === t.id);
        lajur.push({
          feeder: f,
          tube: t,
          y,
          lipat: false,
          atas: y,
          bawah: y + Math.max(0, isi.length - 1) * pitch,
        });
        for (const c of isi) {
          map[c.id] = y;
          y += pitch;
        }
        y += 12;
      }
    }
    const bottom = tubeF.some((t) => !t.sembunyi) ? Math.max(atasPita, y - 12) : atasPita;
    pita.push({ feeder: f, atas: atasPita, bawah: bottom });
    y = bottom;
  }

  return { map, lajur, pita, pitch };
}

export function cableYFromLayout(layout: LayoutResult, cableId: number): number {
  const v = layout.map[cableId];
  return v === undefined || v === null ? -99999 : v;
}

export function centerOf(b: OdpBox): number {
  return b.x + b.w / 2;
}

export function minGapBetween(a: OdpBox, b: OdpBox): number {
  return (a.w + b.w) / 2 + MIN_GAP;
}

export function isRingkas(items: FtthItems): boolean {
  return items.tampilODP === 'ringkas';
}

export function tahapDari(box: OdpBox): SplitterStage[] {
  if (!box.tahap || !box.tahap.length) {
    box.tahap = [{ r: box.numOutputs || RASIO_BAWAAN, dari: -1, dariPort: 0 }];
  }
  return box.tahap;
}

export function portBebas(box: OdpBox): FreePort[] {
  const T = tahapDari(box);
  const dipakai = new Set<string>();
  T.forEach((t) => {
    if (t.dari >= 0) dipakai.add(`${t.dari}:${t.dariPort}`);
  });
  const out: FreePort[] = [];
  T.forEach((t, i) => {
    for (let p = 0; p < t.r; p++) {
      if (!dipakai.has(`${i}:${p}`)) {
        out.push({ tahap: i, port: p, label: `S${i + 1}-${p + 1}` });
      }
    }
  });
  return out;
}

export function rantaiTeks(box: OdpBox): string {
  return tahapDari(box)
    .map((t) => `1:${t.r}`)
    .join('›');
}

export function warnaRasio(r: number | null | undefined): RatioColor {
  if (r === null || r === undefined) return WARNA_LAIN;
  return WARNA_RASIO[r] || WARNA_LAIN;
}

export function geserTerang(hex: string, f: number): string {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) =>
    Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))))
  );
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function warnaPort(box: OdpBox, tahapIdx: number): RatioColor {
  const T = tahapDari(box);
  const t = T[tahapIdx];
  const dasar = warnaRasio(t ? t.r : null);
  const sameRatio = T.filter((x) => t && x.r === t.r);
  if (sameRatio.length <= 1) return dasar;
  const urut = t ? sameRatio.indexOf(t) : 0;
  const f = LANGKAH_TAHAP[urut % LANGKAH_TAHAP.length];
  return { isi: geserTerang(dasar.isi, f), tepi: dasar.tepi, nama: dasar.nama };
}

export function rasioMasuk(box: OdpBox): number | null {
  const t = tahapDari(box).find((x) => x.dari === -1);
  return t ? t.r : null;
}

export function rasioPortTahap(box: OdpBox, tipe: 'in' | 'out', idx: number): number | null {
  if (tipe === 'in') return rasioMasuk(box);
  const f = portBebas(box)[idx];
  const t = f ? tahapDari(box)[f.tahap] : null;
  return t ? t.r : null;
}

export function labelPort(box: OdpBox, tipe: 'in' | 'out', idx: number): string {
  if (tipe === 'in') return 'IN';
  const f = portBebas(box)[idx];
  return f ? f.label : `OUT${idx + 1}`;
}

export function outPitch(n: number): number {
  return n <= 8 ? 26 : n <= 14 ? 18 : n <= 24 ? 13 : 10;
}

export function tahapPunyaAnak(box: OdpBox, i: number): boolean {
  return tahapDari(box).some((t) => t.dari === i);
}

export function tahapRingkas(box: OdpBox, i: number): boolean {
  const t = tahapDari(box)[i];
  if (!t) return false;
  if (t.ringkas !== undefined) return t.ringkas;
  return !tahapPunyaAnak(box, i) && t.r >= 8;
}

export function tataPort(box: OdpBox): PortLayout {
  const bebas = portBebas(box);
  const T = tahapDari(box);
  const nLebar = bebas.filter((f) => !tahapRingkas(box, f.tahap)).length;
  const pitchN = outPitch(Math.max(1, nLebar));
  const pos: number[] = [];
  const grup: PortGroup[] = [];
  let x = 0;
  let tahapLalu: number | null = null;

  const isiTahap: Record<number, number> = {};
  bebas.forEach((f) => {
    isiTahap[f.tahap] = (isiTahap[f.tahap] || 0) + 1;
  });

  bebas.forEach((f) => {
    const ring = tahapRingkas(box, f.tahap);
    if (tahapLalu !== null && f.tahap !== tahapLalu) {
      const prevG = grup[grup.length - 1];
      if (prevG.ring) x += PAD_RINGKAS;
      x += SELA_GRUP;
    }
    if (f.tahap !== tahapLalu) {
      if (ring) x += PAD_RINGKAS;
      grup.push({
        tahap: f.tahap,
        ring,
        r: T[f.tahap] ? T[f.tahap].r : 0,
        x0: x,
        x1: x,
        n: 0,
      });
    }
    const pitch = ring ? LEBAR_BLOK / isiTahap[f.tahap] : pitchN;
    pos.push(x + pitch / 2);
    x += pitch;
    const g = grup[grup.length - 1];
    g.n++;
    g.x1 = x;
    tahapLalu = f.tahap;
  });

  const gAkhir = grup[grup.length - 1];
  if (gAkhir && gAkhir.ring) x += PAD_RINGKAS;

  return { pos, grup, lebar: x, pitchN };
}

export function lebarBox(items: FtthItems, box: OdpBox): number {
  if (isRingkas(items)) return 126;
  const rantai = rantaiTeks(box);
  const lebarBadge = rantai.length * 6.6 + 26;
  const teks = (box.nama || 'ODP').length * 8.2 + lebarBadge + 44;
  return Math.round(Math.max(224, teks, 110 + tataPort(box).lebar + 20));
}

export function boxWidthInitial(numOutputs: number, nama: string | null, rantai: string): number {
  const lebarBadge = (rantai || '1:4').length * 6.6 + 26;
  const teks = (nama || 'ODP').length * 8.2 + lebarBadge + 44;
  return Math.round(Math.max(224, teks, 110 + numOutputs * outPitch(numOutputs) + 20));
}

export function segarkanBox(items: FtthItems, box: OdpBox): void {
  box.numOutputs = portBebas(box).length;
  box.w = lebarBox(items, box);
}

export function gapTampilAntar(items: FtthItems, prev: OdpBox, cur: OdpBox): number {
  const g = cur.jarak || 0;
  const mg = minGapBetween(prev, cur);
  if (items.skalaJarak === 'seragam') return mg + 16;
  if (items.skalaJarak === 'padat') return mg + 70 * Math.log10(1 + g / 200);
  return Math.max(mg, g);
}

export function xAwalBaris(items: FtthItems, f: Feeder | null | undefined): number {
  if (!f || f.indukId === null || f.indukId === undefined) return MARGIN_KIRI;
  const xm = xMulaiFeeder(items, f);
  return xm === -WORLD_INFINITY ? MARGIN_KIRI : xm + 40;
}

export function xDokAkhir(items: FtthItems): number {
  const B = items.boxes.filter((b) => boxTampil(items, b));
  let ujung = MARGIN_KIRI + 700;
  if (B.length) ujung = Math.max(...B.map((b) => b.x + b.w)) + EKOR_KANAN;
  items.feeders.forEach((f) => {
    if (!feederLolos(items, f)) return;
    const xm = xMulaiFeeder(items, f);
    if (xm > -WORLD_INFINITY) ujung = Math.max(ujung, xm + EKOR_KANAN);
  });
  return ujung;
}

export function relayoutItems(items: FtthItems): LayoutResult {
  items.boxes.forEach((b) => segarkanBox(items, b));
  const L = hitungLayout(items);
  const pitaMap: Record<number, RibbonBand> = {};
  L.pita.forEach((p) => {
    pitaMap[p.feeder.id] = p;
  });

  items.feeders.forEach((f) => {
    const daftar = boxFeeder(items, f.id);
    if (!daftar.length) return;
    const p = pitaMap[f.id];
    const yBaris = Math.round((p ? p.atas : items.baseCableY || 260) - BOX_H - ODP_CORRIDOR_GAP);
    let c = xAwalBaris(items, f) + daftar[0].w / 2;
    daftar.forEach((b, i) => {
      if (i > 0) c += gapTampilAntar(items, daftar[i - 1], b);
      b.x = c - b.w / 2;
      b.y = yBaris;
    });
  });

  const orphanBoxes = items.boxes.filter(
    (b) => !items.feeders.some((f) => f.id === b.feederId)
  );
  if (orphanBoxes.length) {
    let cy = MARGIN_KIRI + orphanBoxes[0].w / 2;
    orphanBoxes.forEach((b, i) => {
      if (i > 0) cy += gapTampilAntar(items, orphanBoxes[i - 1], b);
      b.x = cy - b.w / 2;
      b.y = items.baseY || 78;
    });
  }

  return L;
}

export function getPortPos(
  items: FtthItems,
  box: OdpBox,
  type: 'in' | 'out',
  idx = 0
): Point {
  const y = box.y + box.h;
  if (type === 'in') return { x: box.x + (isRingkas(items) ? 22 : 40), y };
  if (isRingkas(items)) return { x: box.x + box.w - 26, y };
  const tt = tataPort(box);
  const startX = box.x + box.w - 20 - tt.lebar;
  return { x: startX + (tt.pos[idx] !== undefined ? tt.pos[idx] : 0), y };
}

export function getPortOfConn(items: FtthItems, conn: SpliceConnector): Point | null {
  const box = items.boxes.find((b) => b.id === conn.boxId);
  if (!box) return null;
  if (conn.portType === 'out' && conn.portIdx >= box.numOutputs) return null;
  return getPortPos(items, box, conn.portType, conn.portIdx);
}

export function getCutX(items: FtthItems, conn: SpliceConnector): number | null {
  const p = getPortOfConn(items, conn);
  if (!p) return null;
  return conn.tx === undefined || conn.tx === null ? p.x : conn.tx;
}

export function computeSegments(
  items: FtthItems,
  cable: CableCore,
  conns: SpliceConnector[]
): Segment[] {
  const pts: { x: number; dir: 'left' | 'right' }[] = [];
  for (const c of conns) {
    if (c.cableId !== cable.id) continue;
    const p = getCutX(items, c);
    if (p === null) continue;
    pts.push({ x: p, dir: c.dir || 'right' });
  }
  if (!pts.length) return [{ x1: -WORLD_INFINITY, x2: WORLD_INFINITY }];
  pts.sort((a, b) => a.x - b.x);

  const gaps: [number, number][] = [];
  if (pts[0].dir !== 'left') gaps.push([pts[0].x - CUT_GAP, pts[0].x]);

  for (let i = 0; i < pts.length - 1; i++) {
    const L = pts[i];
    const R = pts[i + 1];
    const span = R.x - L.x;
    const ownedByL = L.dir === 'right';
    const ownedByR = R.dir === 'left';
    const g = Math.min(SPLICE_GAP, span * 0.6);
    if (!ownedByL && !ownedByR) gaps.push([L.x, R.x]);
    else if (ownedByL && !ownedByR) gaps.push([R.x - g, R.x]);
    else if (!ownedByL && ownedByR) gaps.push([L.x, L.x + g]);
  }

  const last = pts[pts.length - 1];
  if (last.dir !== 'right') gaps.push([last.x, last.x + CUT_GAP]);

  gaps.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const g of gaps) {
    const prev = merged[merged.length - 1];
    if (prev && g[0] <= prev[1]) prev[1] = Math.max(prev[1], g[1]);
    else merged.push([g[0], g[1]]);
  }

  const segs: Segment[] = [];
  let cur = -WORLD_INFINITY;
  for (const m of merged) {
    if (m[0] > cur) segs.push({ x1: cur, x2: m[0] });
    cur = Math.max(cur, m[1]);
  }
  segs.push({ x1: cur, x2: WORLD_INFINITY });
  return segs;
}

export function connPath(
  items: FtthItems,
  layout: LayoutResult,
  conn: SpliceConnector
): Point[] | null {
  const p = getPortOfConn(items, conn);
  const cable = items.cables.find((c) => c.id === conn.cableId);
  if (!p || !cable) return null;
  const cx = getCutX(items, conn);
  if (cx === null) return null;
  const cy = cableYFromLayout(layout, cable.id);
  if (cy < -90000) return null;
  if (Math.abs(cx - p.x) < 1) {
    return [
      { x: p.x, y: p.y },
      { x: p.x, y: cy },
    ];
  }
  const above = items.cables.reduce((m, c) => {
    const y = cableYFromLayout(layout, c.id);
    return y < cy && y > m ? y : m;
  }, -WORLD_INFINITY);
  const hi = above === -WORLD_INFINITY ? p.y + 12 : above + 12;
  const lo = cy - 8;
  let lane = cy - LANE_OFF - (conn.id % 3) * 5;
  lane = Math.max(hi, Math.min(lo, lane));
  if (lane < p.y + 10) lane = (p.y + cy) / 2;
  return [
    { x: p.x, y: p.y },
    { x: p.x, y: lane },
    { x: cx, y: lane },
    { x: cx, y: cy },
  ];
}

export function linkPath(
  items: FtthItems,
  layout: LayoutResult,
  link: JumperLink
): Point[] | null {
  const ba = items.boxes.find((b) => b.id === link.aBoxId);
  const bb = items.boxes.find((b) => b.id === link.bBoxId);
  if (!ba || !bb) return null;
  if (link.aType === 'out' && link.aIdx >= ba.numOutputs) return null;
  if (link.bType === 'out' && link.bIdx >= bb.numOutputs) return null;
  const a = getPortPos(items, ba, link.aType, link.aIdx);
  const b = getPortPos(items, bb, link.bType, link.bIdx);

  const dasar = Math.max(a.y, b.y);
  let lane = dasar + LINK_LANE + (link.lane || 0) * 9;

  const below = items.cables
    .filter((c) => coreTampil(items, c))
    .map((c) => cableYFromLayout(layout, c.id))
    .filter((y) => y > dasar + 6);
  const batas = below.length ? Math.min(...below) - 12 : WORLD_INFINITY;
  if (lane > batas) lane = Math.max(dasar + 12, batas);

  return [a, { x: a.x, y: lane }, { x: b.x, y: lane }, b];
}

export function distToPath(pts: Point[], w: Point): number {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const L2 = dx * dx + dy * dy;
    let t = L2 ? ((w.x - a.x) * dx + (w.y - a.y) * dy) / L2 : 0;
    t = Math.max(0, Math.min(1, t));
    best = Math.min(best, Math.hypot(w.x - (a.x + t * dx), w.y - (a.y + t * dy)));
  }
  return best;
}

export function portTaken(
  items: FtthItems,
  boxId: number,
  portType: 'in' | 'out',
  portIdx: number
): boolean {
  return (
    items.connectors.some(
      (c) => c.boxId === boxId && c.portType === portType && c.portIdx === portIdx
    ) ||
    items.links.some(
      (l) =>
        (l.aBoxId === boxId && l.aType === portType && l.aIdx === portIdx) ||
        (l.bBoxId === boxId && l.bType === portType && l.bIdx === portIdx)
    )
  );
}

export function resolveCut(
  items: FtthItems,
  cableId: number,
  boxId: number,
  portX: number,
  dir: 'left' | 'right',
  wantX?: number | null,
  ignoreId?: number
): number | null {
  let x =
    wantX === undefined || wantX === null
      ? portX
      : Math.abs(wantX - portX) < STRAIGHT_TOL
        ? portX
        : Math.round(wantX / SNAP) * SNAP;

  const lain = items.connectors
    .filter((c) => c.cableId === cableId && c.id !== ignoreId)
    .map((c) => ({ x: getCutX(items, c), dir: c.dir || 'right', boxId: c.boxId }))
    .filter((o): o is { x: number; dir: 'left' | 'right'; boxId: number } => o.x !== null);

  const STEP = SPLICE_GAP * 2 + 4;
  const JELAJAH_MAKS = 210;

  let batasKiri = -WORLD_INFINITY;
  let batasKanan = WORLD_INFINITY;
  if (dir === 'left') {
    const src = lain
      .filter((o) => o.x < x && o.dir === 'right' && o.boxId !== boxId)
      .sort((a, b) => b.x - a.x)[0];
    if (src) batasKiri = src.x;
  } else {
    const dst = lain
      .filter((o) => o.x > x && o.dir === 'left' && o.boxId !== boxId)
      .sort((a, b) => a.x - b.x)[0];
    if (dst) batasKanan = dst.x;
  }

  for (let n = 0; n < 50; n++) {
    const halangan =
      dir === 'left'
        ? lain
            .filter((o) => o.boxId === boxId && o.x < x && o.x > batasKiri)
            .sort((a, b) => b.x - a.x)[0]
        : lain
            .filter((o) => o.boxId === boxId && o.x > x && o.x < batasKanan)
            .sort((a, b) => a.x - b.x)[0];
    const dekat = lain.some((o) => Math.abs(o.x - x) < SPLICE_GAP + 8);
    if (!halangan && !dekat) break;

    const next = halangan
      ? dir === 'left'
        ? halangan.x - STEP
        : halangan.x + STEP
      : x + (dir === 'left' ? -STEP : STEP);
    if (next <= batasKiri || next >= batasKanan) break;
    if (Math.abs(next - portX) > JELAJAH_MAKS) break;
    x = next;
  }
  return Math.abs(x - portX) < 1 ? null : x;
}

export function uraiKoordinat(teks: string | null | undefined): CoordParseResult {
  const t = String(teks || '').trim();
  if (!t) return { ok: true, nilai: null };

  const sah = (la: number, ln: number) =>
    Number.isFinite(la) && Number.isFinite(ln) && Math.abs(la) <= 90 && Math.abs(ln) <= 180;
  const rapi = (la: string | number, ln: string | number): CoordParseResult => ({
    ok: true,
    nilai: `${Number(la).toFixed(6).replace(/\.?0+$/, '')}, ${Number(ln)
      .toFixed(6)
      .replace(/\.?0+$/, '')}`,
  });

  let m: RegExpMatchArray | null;
  if ((m = t.match(/!3d(-?\d+\.?\d*)!4d(-?\d+\.?\d*)/)) && sah(+m[1], +m[2])) {
    return rapi(m[1], m[2]);
  }
  if (
    (m = t.match(/[?&](?:q|query|ll|daddr)=(-?\d+\.?\d*),\s*(-?\d+\.?\d*)/i)) &&
    sah(+m[1], +m[2])
  ) {
    return rapi(m[1], m[2]);
  }
  if ((m = t.match(/@(-?\d+\.?\d*),\s*(-?\d+\.?\d*)/)) && sah(+m[1], +m[2])) {
    return rapi(m[1], m[2]);
  }
  if ((m = t.match(/^\s*(-?\d+\.?\d*)\s*[,;\s]\s*(-?\d+\.?\d*)\s*$/)) && sah(+m[1], +m[2])) {
    return rapi(m[1], m[2]);
  }

  if (/^https?:\/\//i.test(t)) {
    return {
      ok: false,
      pesan: /goo\.gl|maps\.app/i.test(t)
        ? 'Tautan pendek Google Maps tidak memuat koordinat. Buka tautannya dulu lalu salin alamat lengkap yang mengandung /@-6.98,107.63.'
        : 'Koordinat tidak ditemukan pada tautan tersebut.',
    };
  }
  return { ok: false, pesan: 'Format koordinat tidak dikenali. Contoh: -6.98582, 107.63471' };
}

export function tautanMaps(koor: string | null | undefined): string | null {
  if (!koor) return null;
  const u = uraiKoordinat(koor);
  return u.ok && u.nilai
    ? `https://www.google.com/maps?q=${u.nilai.replace(/\s/g, '')}`
    : null;
}

export function noODP(items: FtthItems, box: OdpBox): string {
  const i = boxFeeder(items, box.feederId).indexOf(box);
  return box.nama || `ODP-${i >= 0 ? i + 1 : 1}`;
}

export function seruas(items: FtthItems, cable: CableCore | undefined, x1: number, x2: number): boolean {
  if (!cable) return false;
  const a = Math.min(x1, x2);
  const b = Math.max(x1, x2);
  const eps = 0.5;
  return computeSegments(items, cable, items.connectors).some(
    (s) => s.x1 - eps <= a && s.x2 + eps >= b
  );
}

export function pemasokRuas(items: FtthItems, conn: SpliceConnector): SpliceConnector | null {
  const cx = getCutX(items, conn);
  if (cx === null) return null;
  const kabel = items.cables.find((c) => c.id === conn.cableId);
  const dir = conn.dir || 'right';
  const lain = items.connectors
    .filter((c) => c.cableId === conn.cableId && c.id !== conn.id && c.portType === 'out')
    .map((c) => ({ c, x: getCutX(items, c) }))
    .filter((o): o is { c: SpliceConnector; x: number } => o.x !== null);

  const cocok =
    dir === 'left'
      ? lain
          .filter((o) => o.x < cx && (o.c.dir || 'right') === 'right')
          .sort((a, b) => b.x - a.x)
      : lain
          .filter((o) => o.x > cx && (o.c.dir || 'right') === 'left')
          .sort((a, b) => a.x - b.x);
  const pilih = cocok.find((o) => seruas(items, kabel, cx, o.x));
  return pilih ? pilih.c : null;
}

export function pemakaiRuas(items: FtthItems, conn: SpliceConnector): SpliceConnector[] {
  const cx = getCutX(items, conn);
  if (cx === null) return [];
  const dir = conn.dir || 'right';
  const lain = items.connectors
    .filter((c) => c.cableId === conn.cableId && c.id !== conn.id && c.portType === 'in')
    .map((c) => ({ c, x: getCutX(items, c) }))
    .filter((o): o is { c: SpliceConnector; x: number } => o.x !== null);
  const kabel = items.cables.find((c) => c.id === conn.cableId);
  const cocok =
    dir === 'right'
      ? lain
          .filter((o) => o.x > cx && (o.c.dir || 'right') === 'left')
          .sort((a, b) => a.x - b.x)
      : lain
          .filter((o) => o.x < cx && (o.c.dir || 'right') === 'right')
          .sort((a, b) => b.x - a.x);
  const pilih = cocok.find((o) => seruas(items, kabel, cx, o.x));
  return pilih ? [pilih.c] : [];
}

export function jalurSuplai(items: FtthItems, box: OdpBox): SupplyStep[] {
  const langkah: SupplyStep[] = [];
  const dilewati = new Set<number>();
  let kini: OdpBox | undefined = box;
  let aman = 0;

  while (kini && aman++ < 20) {
    if (dilewati.has(kini.id)) {
      langkah.push({ jenis: 'putar', box: kini });
      break;
    }
    dilewati.add(kini.id);

    const masuk = items.connectors.find((c) => c.boxId === kini!.id && c.portType === 'in');
    if (!masuk) {
      const jp = items.links.find(
        (l) =>
          (l.aBoxId === kini!.id && l.aType === 'in') ||
          (l.bBoxId === kini!.id && l.bType === 'in')
      );
      if (jp) {
        const currentId = kini.id;
        const sisi: { boxId: number; tipe: 'in' | 'out'; idx: number } =
          jp.aBoxId === currentId && jp.aType === 'in'
            ? { boxId: jp.bBoxId, tipe: jp.bType, idx: jp.bIdx }
            : { boxId: jp.aBoxId, tipe: jp.aType, idx: jp.aIdx };
        const bAsal: OdpBox | undefined = items.boxes.find((b) => b.id === sisi.boxId);
        langkah.push({ jenis: 'jumper', box: kini, link: jp, asalBox: bAsal, asalPort: sisi });
        if (!bAsal || bAsal.id === currentId) break;
        kini = bAsal;
        continue;
      }
      langkah.push({ jenis: 'putus', box: kini });
      break;
    }

    const kabel = items.cables.find((c) => c.id === masuk.cableId);
    if (!kabel) {
      langkah.push({ jenis: 'putus', box: kini });
      break;
    }

    const asal = pemasokRuas(items, masuk);
    if (!asal) {
      const cx = getCutX(items, masuk) ?? 0;
      const dir = masuk.dir || 'right';
      const awalCore = Math.max(MARGIN_KIRI, xMulaiCable(items, kabel));
      const menyentuhPangkal = dir === 'left' && seruas(items, kabel, awalCore + 1, cx);
      const dipakaiSplitter = items.connectors.some(
        (c) => c.cableId === masuk.cableId && c.portType === 'out' && c.boxId !== kini!.id
      );
      const f = feederOfTube(items, tubeOf(items, kabel));
      if (menyentuhPangkal && !dipakaiSplitter) {
        langkah.push({
          jenis: 'pangkal',
          box: kini,
          kabel,
          feeder: f,
          sebab: null,
        });
      } else {
        langkah.push({
          jenis: 'buntu',
          box: kini,
          kabel,
          feeder: f,
          sebab: menyentuhPangkal && dipakaiSplitter ? 'dipakai-splitter' : null,
        });
      }
      break;
    }

    const boxAsal = items.boxes.find((b) => b.id === asal.boxId);
    if (!boxAsal) {
      langkah.push({ jenis: 'buntu', box: kini, kabel, feeder: null, sebab: null });
      break;
    }
    langkah.push({ jenis: 'lompat', box: kini, kabel, asalBox: boxAsal, asalConn: asal });
    if (boxAsal.id === kini.id) break;
    kini = boxAsal;
  }
  return langkah;
}

export function jalurTurunan(items: FtthItems, box: OdpBox): DownstreamItem[] {
  const hasil: DownstreamItem[] = [];
  items.links.forEach((l) => {
    let sini: { tipe: 'in' | 'out'; idx: number } | null = null;
    let sana: { boxId: number; tipe: 'in' | 'out'; idx: number } | null = null;
    if (l.aBoxId === box.id) {
      sini = { tipe: l.aType, idx: l.aIdx };
      sana = { boxId: l.bBoxId, tipe: l.bType, idx: l.bIdx };
    } else if (l.bBoxId === box.id) {
      sini = { tipe: l.bType, idx: l.bIdx };
      sana = { boxId: l.aBoxId, tipe: l.aType, idx: l.aIdx };
    }
    if (!sini || sini.tipe !== 'out' || !sana || sana.tipe !== 'in') return;
    const b = items.boxes.find((x) => x.id === sana!.boxId);
    if (b && b.id !== box.id) hasil.push({ box: b, dariPort: sini.idx, link: l, kePort: 'in' });
  });

  items.connectors
    .filter((c) => c.boxId === box.id && c.portType === 'out')
    .forEach((oc) => {
      pemakaiRuas(items, oc).forEach((pc) => {
        const b = items.boxes.find((x) => x.id === pc.boxId);
        if (b && b.id !== box.id) {
          hasil.push({
            box: b,
            dariPort: oc.portIdx,
            kabel: items.cables.find((c) => c.id === oc.cableId),
            kePort: pc.portType,
            kePortIdx: pc.portIdx,
          });
        }
      });
    });
  return hasil;
}

export function rugiSplitter(r: number): number {
  return RUGI_SPLITTER[r] !== undefined ? RUGI_SPLITTER[r] : 10 * Math.log10(r) + 1.2;
}

export function rantaiTahapKe(box: OdpBox, tahapIdx: number): number[] {
  const T = tahapDari(box);
  const urut: number[] = [];
  let i = tahapIdx;
  let aman = 0;
  while (i >= 0 && aman++ < 12) {
    urut.unshift(i);
    i = T[i] ? T[i].dari : -1;
  }
  return urut;
}

/**
 * Recursively computes total upstream join-box distance (fixing multi-level branch bug).
 */
export function totalJoinJarak(items: FtthItems, fid: number | null | undefined, seen = new Set<number>()): number {
  if (fid === null || fid === undefined || seen.has(fid)) return 0;
  seen.add(fid);
  const f = feederById(items, fid);
  if (!f || f.indukId === null || f.indukId === undefined) return 0;
  return (f.joinJarak || 0) + totalJoinJarak(items, f.indukId, seen);
}

export function panjangJalur(items: FtthItems, box: OdpBox | null | undefined): number {
  if (!box) return 0;
  const daftar = boxFeeder(items, box.feederId);
  let m = 0;
  for (const b of daftar) {
    m += b.jarak || 0;
    if (b.id === box.id) break;
  }
  return m + totalJoinJarak(items, box.feederId);
}

export function findOltForOtbPort(
  items: FtthItems,
  otbId: number,
  portNo: number
): { olt: OltDevice; port: OltDevice['ports'][number] } | null {
  for (const o of items.olts || []) {
    for (const p of o.ports || []) {
      if (p.otbId === otbId && p.otbPortNo === portNo) {
        return { olt: o, port: p };
      }
    }
  }
  return null;
}

export function findOtbPortLink(
  items: FtthItems,
  otbId: number | null | undefined,
  portNo: number | null | undefined
): { otb: OtbDevice; port: OtbDevice['ports'][number] } | null {
  if (otbId === null || otbId === undefined || portNo === null || portNo === undefined) {
    return null;
  }
  const otb = (items.otbs || []).find((x) => x.id === otbId);
  if (!otb) return null;
  const port = otb.ports.find((p) => p.no === portNo);
  if (!port) return null;
  return { otb, port };
}

export function portUntukCable(
  items: FtthItems,
  cableId: number | null | undefined,
  visited = new Set<number>()
): {
  olt: OltDevice;
  port: OltDevice['ports'][number];
  tepat: boolean;
  viaOtb?: string;
  viaJoin?: string;
} | null {
  if (cableId === null || cableId === undefined || visited.has(cableId)) return null;
  visited.add(cableId);
  const kb = items.cables.find((c) => c.id === cableId);
  if (!kb) return null;
  const f = feederOfCable(items, kb);
  const fid = f ? f.id : null;

  // 1a. Primary path: exact core patched through OTB port -> OLT PON port
  for (const otb of items.otbs || []) {
    for (const op of otb.ports || []) {
      if (op.cableId === cableId) {
        const src = findOltForOtbPort(items, otb.id, op.no);
        if (src) {
          return {
            olt: src.olt,
            port: src.port,
            tepat: true,
            viaOtb: `${otb.nama} P${op.no}`,
          };
        }
      }
    }
  }
  // 1b. Primary path: feeder-wide OTB port -> OLT PON port
  for (const otb of items.otbs || []) {
    for (const op of otb.ports || []) {
      if (op.feederId !== null && op.feederId === fid && op.cableId === null) {
        const src = findOltForOtbPort(items, otb.id, op.no);
        if (src) {
          return {
            olt: src.olt,
            port: src.port,
            tepat: false,
            viaOtb: `${otb.nama} P${op.no}`,
          };
        }
      }
    }
  }

  // 2. Direct legacy path: OLT PON port directly assigned to feeder/core (no OTB)
  for (const o of items.olts || []) {
    for (const p of o.ports || []) {
      if (p.otbId !== null && p.otbId !== undefined) continue;
      if (p.cableId === cableId) return { olt: o, port: p, tepat: true };
    }
  }
  for (const o of items.olts || []) {
    for (const p of o.ports || []) {
      if (p.otbId !== null && p.otbId !== undefined) continue;
      if (p.feederId !== null && p.feederId === fid && p.cableId === null) {
        return { olt: o, port: p, tepat: false };
      }
    }
  }

  // 3. Branch feeder via join box mapping -> recurse upstream to parent core
  if (f && f.indukId !== null && Array.isArray(f.peta)) {
    const map = f.peta.find((m) => m.a === cableId);
    if (map) {
      const parentPort = portUntukCable(items, map.i, visited);
      if (parentPort) {
        return { ...parentPort, viaJoin: f.nama };
      }
    }
  }
  return null;
}

export function dayaPangkal(
  items: FtthItems,
  cableId: number | null | undefined
): { ok: boolean; nilai: number | null; sumber: string | null } {
  const t = portUntukCable(items, cableId);
  if (!t) return { ok: false, nilai: null, sumber: null };
  const ket = t.port.catatan ? ` — ${t.port.catatan}` : '';
  const otbNote = t.viaOtb ? ` (via ${t.viaOtb})` : '';
  const joinNote = t.viaJoin ? ` (via JB ${t.viaJoin})` : '';
  if (t.tepat) {
    return {
      ok: true,
      nilai: t.port.sfp,
      sumber: `${t.olt.nama} · PON ${t.port.no}${otbNote}${joinNote}${ket}`,
    };
  }
  return {
    ok: true,
    nilai: t.port.sfp,
    sumber: `${t.olt.nama} · PON ${t.port.no}${otbNote} (lewat feeder)${joinNote}${ket}`,
  };
}

export const JENIS_RUGI_LABEL: Record<string, string> = {
  splitter: 'Splitter',
  serat: 'Serat',
  splice: 'Splice',
  konektor: 'Konektor',
  cadangan: 'Cadangan',
};

export function dayaODP(items: FtthItems, box: OdpBox): OdpPowerResult {
  const empty: OdpPowerResult = {
    ok: false,
    rinci: [],
    rinciKeluar: [],
    dayaMasuk: 0,
    dayaKeluar: 0,
    jarak: 0,
    tahapMasuk: null,
    dayaTahap: [],
    port: [],
    dayaMin: 0,
    dayaMaks: 0,
    rekap: {},
    rugiTotal: 0,
  };
  const o = getOptConfig(items);
  const jalur = jalurSuplai(items, box);

  if (!jalur.length || jalur[0].jenis === 'putus') {
    return { ...empty, alasan: 'Port IN belum displice.' };
  }
  if (jalur.some((l) => l.jenis === 'putar')) {
    return { ...empty, alasan: 'Jalur suplai berputar — periksa arah splicing.' };
  }
  const buntu = jalur.find((l) => l.jenis === 'buntu');
  if (buntu && buntu.jenis === 'buntu') {
    return {
      ...empty,
      alasan:
        buntu.sebab === 'dipakai-splitter'
          ? `Core ${buntu.kabel ? `${buntu.kabel.coreId} ${buntu.kabel.nama}` : ''} sudah dipakai splitter lain sebagai core distribusi — ruas di ${noODP(items, buntu.box)} adalah potongan mati.`
          : `Ruas core di ${noODP(items, buntu.box)} tidak tersambung ke pemasok mana pun — core mati.`,
    };
  }
  const pangkalStep = jalur.find((l) => l.jenis === 'pangkal');
  if (!pangkalStep || pangkalStep.jenis !== 'pangkal') {
    return { ...empty, alasan: 'Jalur belum sampai ke kabel utama.' };
  }

  const pangkal = dayaPangkal(items, pangkalStep.kabel.id);
  if (!pangkal.ok || pangkal.nilai === null || !pangkal.sumber) {
    return {
      ...empty,
      alasan:
        'Belum ada OLT yang ditugaskan ke feeder ini. Tambahkan OLT dan tugaskan port PON di tampilan Manajemen OLT.',
    };
  }

  const rinci: PowerLineItem[] = [
    { label: `Daya keluar ${pangkal.sumber}`, nilai: pangkal.nilai, satuan: 'dBm', jenis: 'awal' },
  ];

  if (o.konOlt > 0) {
    rinci.push({
      label: `Konektor sisi OLT / ODC (${o.konOlt} buah)`,
      nilai: -o.konOlt * o.konektor,
      jenis: 'konektor',
    });
  }
  if (o.jarakOlt > 0) {
    rinci.push({
      label: `Serat OLT → pangkal ${Math.round(o.jarakOlt).toLocaleString('id-ID')} m`,
      nilai: -((o.jarakOlt / 1000) * o.serat),
      jenis: 'serat',
    });
  }

  const urut = jalur.slice().reverse();
  let jarakTotal = o.jarakOlt || 0;

  urut.forEach((l) => {
    if (l.jenis === 'pangkal') {
      const m = panjangJalur(items, l.box);
      const km = m / 1000;
      jarakTotal += m;
      if (km > 0) {
        rinci.push({
          label: `Serat ${Math.round(m).toLocaleString('id-ID')} m`,
          nilai: -(km * o.serat),
          jenis: 'serat',
        });
      }
      rinci.push({ label: `Splice di ${noODP(items, l.box)}`, nilai: -o.splice, jenis: 'splice' });
      rinci.push({
        label: `Konektor (barel) di ${noODP(items, l.box)}`,
        nilai: -o.konektor,
        jenis: 'konektor',
      });
    } else if (l.jenis === 'lompat') {
      const bAsal = l.asalBox;
      const fb = portBebas(bAsal)[l.asalConn.portIdx];
      if (fb) {
        const T = tahapDari(bAsal);
        rantaiTahapKe(bAsal, fb.tahap).forEach((ti, urutan) => {
          rinci.push({
            label: `Splitter 1:${T[ti].r} di ${noODP(items, bAsal)}${urutan > 0 ? ` (S${ti + 1})` : ''}`,
            nilai: -rugiSplitter(T[ti].r),
            jenis: 'splitter',
          });
        });
      }
      const jarak = Math.abs(panjangJalur(items, l.box) - panjangJalur(items, bAsal));
      jarakTotal += jarak;
      if (jarak > 0) {
        rinci.push({
          label: `Serat ${Math.round(jarak).toLocaleString('id-ID')} m`,
          nilai: -((jarak / 1000) * o.serat),
          jenis: 'serat',
        });
      }
      rinci.push({ label: `Splice di ${noODP(items, l.box)}`, nilai: -o.splice, jenis: 'splice' });
      rinci.push({
        label: `Konektor (barel) di ${noODP(items, l.box)}`,
        nilai: -o.konektor,
        jenis: 'konektor',
      });
    } else if (l.jenis === 'jumper') {
      const bAsal = l.asalBox;
      if (bAsal && l.asalPort.tipe === 'out') {
        const fb = portBebas(bAsal)[l.asalPort.idx];
        if (fb) {
          const T = tahapDari(bAsal);
          rantaiTahapKe(bAsal, fb.tahap).forEach((ti, urutan) => {
            rinci.push({
              label: `Splitter 1:${T[ti].r} di ${noODP(items, bAsal)}${urutan > 0 ? ` (S${ti + 1})` : ''}`,
              nilai: -rugiSplitter(T[ti].r),
              jenis: 'splitter',
            });
          });
        }
      }
      rinci.push({
        label: `${l.link.nama || 'Kabel precon'} (2 konektor)`,
        nilai: -2 * o.konektor,
        jenis: 'konektor',
      });
    }
  });

  if (o.cadangan > 0) {
    rinci.push({
      label: 'Cadangan (penuaan & perbaikan)',
      nilai: -o.cadangan,
      jenis: 'cadangan',
    });
  }

  const dayaMasuk = rinci.reduce((a, r) => a + r.nilai, 0);
  const T = tahapDari(box);
  const dayaTahap: (number | null)[] = new Array(T.length).fill(null);

  for (let putar = 0; putar < T.length + 2; putar++) {
    T.forEach((t, i) => {
      if (dayaTahap[i] !== null) return;
      if (t.dari === -1) {
        dayaTahap[i] = dayaMasuk;
        return;
      }
      const induk = dayaTahap[t.dari];
      if (induk !== null && T[t.dari]) {
        dayaTahap[i] = induk - rugiSplitter(T[t.dari].r);
      }
    });
  }

  const port: PortPowerInfo[] = portBebas(box).map((f, idx) => ({
    idx,
    label: f.label,
    tahap: f.tahap,
    r: T[f.tahap] ? T[f.tahap].r : null,
    masuk: dayaTahap[f.tahap],
    daya:
      dayaTahap[f.tahap] === null || !T[f.tahap]
        ? null
        : dayaTahap[f.tahap]! - rugiSplitter(T[f.tahap].r),
  }));

  const iIn = T.findIndex((t) => t.dari === -1);
  const tIn = iIn >= 0 ? T[iIn] : null;
  const rinciKeluar = rinci.slice();
  if (tIn) {
    rinciKeluar.push({
      label: `Splitter 1:${tIn.r} di ODP ini`,
      nilai: -rugiSplitter(tIn.r),
      jenis: 'splitter',
    });
  }
  const dayaKeluar = rinciKeluar.reduce((a, r) => a + r.nilai, 0);
  const nilaiPort = port.map((p) => p.daya).filter((v): v is number => v !== null);
  const dayaMin = nilaiPort.length ? Math.min(...nilaiPort) : dayaKeluar;
  const dayaMaks = nilaiPort.length ? Math.max(...nilaiPort) : dayaKeluar;

  const rekap: Record<string, number> = {};
  rinciKeluar.forEach((r) => {
    if (r.jenis === 'awal') return;
    rekap[r.jenis] = (rekap[r.jenis] || 0) + r.nilai;
  });
  const rugiTotal = Object.values(rekap).reduce((a, v) => a + v, 0);

  return {
    ok: true,
    rinci,
    rinciKeluar,
    dayaMasuk,
    dayaKeluar,
    jarak: jarakTotal,
    tahapMasuk: tIn ? tIn.r : null,
    dayaTahap,
    port,
    dayaMin,
    dayaMaks,
    rekap,
    rugiTotal,
  };
}

export function mutuDaya(
  items: FtthItems,
  dbm: number
): { nama: 'Baik' | 'Waspada' | 'Kritis'; warnaHex: string; tone: 'hijau' | 'jingga' | 'merah' } {
  const o = getOptConfig(items);
  if (dbm >= o.batasBaik) return { nama: 'Baik', warnaHex: '#1FA37A', tone: 'hijau' };
  if (dbm >= o.batasKritis) return { nama: 'Waspada', warnaHex: '#E8862B', tone: 'jingga' };
  return { nama: 'Kritis', warnaHex: '#D9455A', tone: 'merah' };
}

export function fmtDb(v: number): string {
  return (v > 0 ? '+' : '') + v.toFixed(2);
}

export function totalNetworkMeters(items: FtthItems): number {
  let total = 0;
  items.boxes.forEach((b) => {
    total += b.jarak || 0;
  });
  items.feeders.forEach((f) => {
    if (f.indukId !== null && f.joinJarak) total += f.joinJarak;
  });
  return Math.round(total);
}

export function findDuplicateCoreIds(items: FtthItems): number[] {
  const usedInSplice = new Set(items.connectors.map((c) => c.cableId));
  const usedInJoin = new Set<number>();
  items.feeders.forEach((f) => {
    (f.peta || []).forEach((m) => {
      usedInJoin.add(m.i);
      usedInJoin.add(m.a);
    });
  });
  const seen = new Map<string, number>();
  const duplicates: number[] = [];

  items.cables.forEach((c) => {
    const key = `${c.tubeId}:${c.coreId}:${c.color.toLowerCase()}`;
    if (!seen.has(key)) {
      seen.set(key, c.id);
      return;
    }
    if (!usedInSplice.has(c.id) && !usedInJoin.has(c.id)) {
      duplicates.push(c.id);
    }
  });

  return duplicates;
}

export function coreDipakai(items: FtthItems, cableId: number): boolean {
  return items.connectors.some((c) => c.cableId === cableId);
}

export function spliceCount(items: FtthItems, cableId: number): number {
  return items.connectors.filter((c) => c.cableId === cableId).length;
}

export function coreMilikBox(items: FtthItems, boxId: number): Set<number> {
  const set = new Set<number>();
  items.connectors.forEach((c) => {
    if (c.boxId === boxId) set.add(c.cableId);
  });
  return set;
}

export function ringkasDataText(items: FtthItems): string {
  return `${items.feeders.length} feeder · ${items.cables.length} core · ${items.boxes.length} ODP · ${items.connectors.length} splice`;
}

export function odpBerkoordinat(items: FtthItems): { box: OdpBox; lat: number; lng: number }[] {
  const list: { box: OdpBox; lat: number; lng: number }[] = [];
  items.boxes.forEach((b) => {
    const u = uraiKoordinat(b.koor);
    if (!u.ok || !u.nilai) return;
    const [la, ln] = u.nilai.split(',').map((v) => parseFloat(v));
    if (Number.isFinite(la) && Number.isFinite(ln)) {
      list.push({ box: b, lat: la, lng: ln });
    }
  });
  return list;
}

export function jarakMeterGeo(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const R = 6371000;
  const rad = (v: number) => (v * Math.PI) / 180;
  const dLa = rad(b.lat - a.lat);
  const dLn = rad(b.lng - a.lng);
  const x =
    Math.sin(dLa / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLn / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(x)));
}

export function fmtJarak(m: number): string {
  return m < 1000 ? `${m} m` : `${(m / 1000).toFixed(m < 10000 ? 2 : 1)} km`;
}

export function generateKml(items: FtthItems, projectName: string | null): string {
  const d = odpBerkoordinat(items);
  const esc = (t: string | number | null | undefined) =>
    String(t ?? '').replace(/[<>&]/g, (m) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[m] || m));

  const feederIds = [...new Set(d.map((o) => o.box.feederId))];
  const iconMap: Record<string, string> = {
    '#e8000d': 'red',
    '#8e44ad': 'purple',
    '#0f766e': 'green',
    '#d35400': 'orange',
    '#2c3e50': 'blue',
    '#c2185b': 'pink',
  };

  let kml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  kml += `<kml xmlns="http://www.opengis.com/kml/2.2"><Document>\n`;
  kml += `<name>${esc(projectName || 'FTTH Core')}</name>\n`;
  kml += `<description>${esc(ringkasDataText(items))}</description>\n`;

  feederIds.forEach((fid) => {
    const f = feederById(items, fid);
    const warna = iconMap[(f ? f.warna : '').toLowerCase()] || 'blue';
    kml += `<Style id="f${fid ?? 'none'}"><IconStyle><Icon><href>https://maps.google.com/mapfiles/ms/icons/${warna}-dot.png</href></Icon></IconStyle></Style>\n`;
  });

  feederIds.forEach((fid) => {
    const f = feederById(items, fid);
    kml += `<Folder><name>${esc(f ? f.nama : 'Tanpa feeder')}</name>\n`;
    d.filter((o) => o.box.feederId === fid).forEach((o) => {
      const b = o.box;
      const ket = [
        `Feeder: ${f ? f.nama : '-'}`,
        `Splitter: ${rantaiTeks(b)} (${b.numOutputs} port)`,
        b.alamat ? `Alamat: ${b.alamat}` : null,
        `Koordinat: ${o.lat}, ${o.lng}`,
      ]
        .filter(Boolean)
        .join('\n');
      kml += `<Placemark><name>${esc(noODP(items, b))}</name>`;
      kml += `<styleUrl>#f${fid ?? 'none'}</styleUrl>`;
      kml += `<description>${esc(ket)}</description>`;
      kml += `<Point><coordinates>${o.lng},${o.lat},0</coordinates></Point>`;
      kml += `</Placemark>\n`;
    });
    kml += `</Folder>\n`;
  });

  kml += `</Document></kml>`;
  return kml;
}

export function normalizePayload(raw: unknown): {
  items: FtthItems;
  counters: IdCounters;
  view: { scale: number; offsetX: number; offsetY: number };
} {
  const d = (typeof raw === 'string' ? JSON.parse(raw) : raw) as Partial<ProjectPayload>;
  if (!d || !d.items || typeof d.items !== 'object') {
    throw new Error('Struktur data JSON tidak dikenali.');
  }
  const items = cloneItems(d.items as FtthItems);
  const maxId = (arr: { id: number }[] | undefined) =>
    (arr || []).reduce((m, x) => Math.max(m, (x?.id ?? -1) + 1), 0);

  const u = (d.urut || {}) as Partial<IdCounters>;
  const counters: IdCounters = {
    cable: u.cable ?? maxId(items.cables),
    box: u.box ?? maxId(items.boxes),
    conn: u.conn ?? maxId(items.connectors),
    link: u.link ?? maxId(items.links),
    tube: u.tube ?? maxId(items.tubes),
    feeder: u.feeder ?? maxId(items.feeders),
    olt: u.olt ?? maxId(items.olts),
    otb: u.otb ?? maxId(items.otbs),
  };

  ensureFeedersAndMigration(items, counters);
  relayoutItems(items);

  const view = {
    scale: d.tampilan?.scale && d.tampilan.scale >= 0.05 ? d.tampilan.scale : 0.9,
    offsetX: Number.isFinite(d.tampilan?.offsetX) ? d.tampilan!.offsetX : 40,
    offsetY: Number.isFinite(d.tampilan?.offsetY) ? d.tampilan!.offsetY : 120,
  };
  return { items, counters, view };
}

export function generateClosureSvg(items: FtthItems, box: OdpBox): string {
  const dipakai = items.connectors.filter((c) => c.boxId === box.id);
  let tubeId: number | null = null;
  for (const c of dipakai) {
    const cb = items.cables.find((x) => x.id === c.cableId);
    if (cb) {
      tubeId = cb.tubeId;
      break;
    }
  }
  if (tubeId === null) {
    const ownTubes = box.feederId !== null ? tubeFeeder(items, box.feederId) : [];
    if (ownTubes.length) tubeId = ownTubes[0].id;
    else if (items.tubes.length) tubeId = items.tubes[0].id;
  }
  const tube = items.tubes.find((t) => t.id === tubeId) || null;
  const cores = items.cables.filter((c) => c.tubeId === tubeId);
  const sisiDari = (c: SpliceConnector) => ((c.dir || 'right') === 'left' ? 'kiri' : 'kanan');
  const bebas = portBebas(box);

  const baris = cores.map((cb) => {
    const cs = dipakai.filter((c) => c.cableId === cb.id);
    const masuk = cs.find((c) => c.portType === 'in');
    const keluar = cs
      .filter((c) => c.portType === 'out')
      .map((c) => ({
        idx: c.portIdx,
        sisi: sisiDari(c),
        tahap: bebas[c.portIdx] ? bebas[c.portIdx].tahap : 0,
        label: bebas[c.portIdx] ? bebas[c.portIdx].label : `OUT${c.portIdx + 1}`,
      }));
    return {
      core: cb,
      petik: !!masuk,
      petikSisi: masuk ? sisiDari(masuk) : null,
      keluar,
      lewat: !masuk && !keluar.length,
    };
  });

  const n = baris.length || 6;
  const W = 900;
  const PITCH = 26;
  const TINGGI_TAHAP = 46;
  const T = tahapDari(box);
  const ruangAtas = (T.length - 1) * TINGGI_TAHAP;
  const trayH = n * PITCH + 24;
  const H = 216 + trayH + ruangAtas;

  const feedY = H - 46;
  const bendL = 150;
  const bendR = W - 150;
  const trayX1 = 250;
  const trayX2 = W - 250;
  const trayY = 132 + ruangAtas;
  const colL = trayX1 + 46;
  const colR = trayX2 - 46;
  const rowY = (i: number) => trayY + 22 + i * PITCH;
  const warnaTube = tube ? tube.warna : '#0000FF';
  const esc = (t: string | number | null | undefined) =>
    String(t ?? '').replace(/[<>&]/g, (m) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[m] || m));

  let g = `<rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>`;
  const lapisanLabel: string[] = [];
  const plat = (
    x: number,
    y: number,
    txt: string,
    o: { uk?: number; tebal?: boolean; anc?: string; warna?: string } = {}
  ) => {
    const uk = o.uk || 9;
    const tebal = o.tebal ? 'font-weight="bold" ' : '';
    const lebar = String(txt).length * uk * 0.58 + 7;
    const anc = o.anc || 'start';
    const kx = anc === 'end' ? x - lebar + 3.5 : anc === 'middle' ? x - lebar / 2 : x - 3.5;
    lapisanLabel.push(
      `<rect x="${kx}" y="${y - uk + 0.5}" width="${lebar}" height="${uk + 4}" rx="2.5" fill="#ffffff" fill-opacity=".95"/>` +
        `<text x="${x}" y="${y}" text-anchor="${anc}" font-family="Arial, sans-serif" font-size="${uk}" ${tebal}fill="${o.warna || '#333'}">${txt}</text>`
    );
  };

  g += `<text x="60" y="34" font-family="Arial, sans-serif" font-size="17" font-weight="bold" fill="#111">${esc(noODP(items, box))}</text>`;
  if (box.alamat) {
    g += `<text x="60" y="55" font-family="Arial, sans-serif" font-size="12.5" fill="#333">${esc(box.alamat)}</text>`;
  }
  if (box.koor) {
    const parsed = uraiKoordinat(box.koor);
    if (parsed.ok && parsed.nilai) {
      const [la, ln] = parsed.nilai.split(',');
      g += `<text x="60" y="74" font-family="monospace" font-size="11.5" fill="#555">${esc(la.trim())}, ${esc(ln.trim())}</text>`;
    }
  }

  g += `<path d="M0 ${feedY} H ${bendL - 34}" stroke="#e8000d" stroke-width="11" fill="none"/>`;
  g += `<path d="M ${bendR + 34} ${feedY} H ${W}" stroke="#e8000d" stroke-width="11" fill="none"/>`;
  g += `<path d="M ${bendL - 34} ${feedY} Q ${bendL} ${feedY} ${bendL} ${feedY - 30} L ${bendL} ${trayY + trayH + 6}" stroke="#e8000d" stroke-width="11" fill="none" stroke-linecap="round"/>`;
  g += `<path d="M ${bendR + 34} ${feedY} Q ${bendR} ${feedY} ${bendR} ${feedY - 30} L ${bendR} ${trayY + trayH + 6}" stroke="#e8000d" stroke-width="11" fill="none" stroke-linecap="round"/>`;
  g += `<text x="${bendL - 46}" y="${feedY - 16}" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#0033cc">B</text>`;
  g += `<text x="${bendR + 22}" y="${feedY - 16}" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#0033cc">B</text>`;

  g += `<path d="M ${bendL} ${trayY + trayH + 6} Q ${bendL} ${trayY + trayH - 20} ${bendL + 40} ${trayY + trayH - 20} L ${trayX1 - 10} ${trayY + trayH - 20}" stroke="${warnaTube}" stroke-width="6" fill="none"/>`;
  g += `<path d="M ${bendR} ${trayY + trayH + 6} Q ${bendR} ${trayY + trayH - 20} ${bendR - 40} ${trayY + trayH - 20} L ${trayX2 + 10} ${trayY + trayH - 20}" stroke="${warnaTube}" stroke-width="6" fill="none"/>`;

  plat((trayX1 + trayX2) / 2, trayY - 8, `${esc(tube ? tube.nama : 'TUBE')} — ${n} CORE`, {
    anc: 'middle',
    uk: 11,
    tebal: true,
    warna: '#555',
  });

  baris.forEach((b, i) => {
    const y = rowY(i);
    g += `<path d="M ${trayX1 - 10} ${trayY + trayH - 20} C ${trayX1 + 6} ${trayY + trayH - 20} ${colL - 40} ${y} ${colL - 16} ${y}" stroke="${b.core.color}" stroke-width="2" fill="none" opacity=".85"/>`;
    g += `<path d="M ${trayX2 + 10} ${trayY + trayH - 20} C ${trayX2 - 6} ${trayY + trayH - 20} ${colR + 40} ${y} ${colR + 16} ${y}" stroke="${b.core.color}" stroke-width="2" fill="none" opacity=".85"/>`;
  });

  const laneP = trayY - 42;
  const sxIn = trayX2 - 150;
  const sxOut = trayX2 - 150;

  baris.forEach((b, i) => {
    const y = rowY(i);
    const no = String(b.core.coreId).padStart(2, '0');
    g += `<rect x="${colL - 16}" y="${y - 8}" width="32" height="16" rx="3" fill="#eef1f4" stroke="#aab" stroke-width=".8"/>`;
    g += `<rect x="${colR - 16}" y="${y - 8}" width="32" height="16" rx="3" fill="#eef1f4" stroke="#aab" stroke-width=".8"/>`;
    g += `<text x="${colL}" y="${y + 4}" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" fill="#333">${no}</text>`;
    g += `<text x="${colR}" y="${y + 4}" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" fill="#333">${no}</text>`;

    if (b.lewat) {
      g += `<line x1="${colL + 16}" y1="${y}" x2="${colR - 16}" y2="${y}" stroke="${b.core.color}" stroke-width="2.4"/>`;
      const dx = i % 2 ? -26 : 26;
      g += `<circle cx="${(colL + colR) / 2 + dx}" cy="${y}" r="4" fill="#1FA37A" stroke="#fff" stroke-width="1.2"/>`;
    }
    if (b.petik) {
      const kiri = b.petikSisi === 'kiri';
      const xTitik = kiri ? colL + 16 : colR - 16;
      const xBelok = kiri ? colL + 70 : colR - 70;
      g += `<path d="M ${xTitik} ${y} H ${xBelok} V ${laneP} H ${sxIn}" stroke="${b.core.color}" stroke-width="2.6" fill="none"/>`;
      g += `<circle cx="${xTitik}" cy="${y}" r="4.5" fill="#1FA37A" stroke="#fff" stroke-width="1.2"/>`;
      plat(kiri ? xBelok + 5 : xBelok - 5, y - 7, 'PETIK', {
        anc: kiri ? 'start' : 'end',
        uk: 9.5,
        tebal: true,
        warna: '#c0392b',
      });
    }
    b.keluar.forEach((k) => {
      const kiri = k.sisi === 'kiri';
      const xTitik = kiri ? colL - 16 : colR + 16;
      const xBelok = kiri ? colL - 70 : colR + 70;
      const yTahap = laneP - (k.tahap || 0) * TINGGI_TAHAP;
      g += `<path d="M ${sxOut + 44} ${yTahap} H ${xBelok} V ${y} H ${xTitik}" stroke="${b.core.color}" stroke-width="2" fill="none" opacity=".9"/>`;
      const wrp = warnaRasio(T[k.tahap] ? T[k.tahap].r : null);
      g += `<circle cx="${xTitik}" cy="${y}" r="5.5" fill="${wrp.isi}" stroke="#fff" stroke-width="1.4"/>`;
      plat(kiri ? xTitik - 9 : xTitik + 9, y - 7, k.label, {
        anc: kiri ? 'end' : 'start',
        uk: 9,
        tebal: true,
        warna: wrp.tepi,
      });
    });
  });

  T.forEach((t, i) => {
    const yS = laneP - i * TINGGI_TAHAP;
    if (t.dari >= 0) {
      const yI = laneP - t.dari * TINGGI_TAHAP;
      g += `<path d="M ${sxIn + 44} ${yI} H ${sxIn + 56} V ${yS} H ${sxIn}" stroke="#1b4f72" stroke-width="1.8" fill="none" stroke-dasharray="4 3"/>`;
      plat(sxIn + 57, (yI + yS) / 2 + 3, `S${t.dari + 1}-${t.dariPort + 1}`, {
        uk: 8,
        warna: '#1b4f72',
      });
    }
    const wr = warnaRasio(t.r);
    g += `<polygon points="${sxIn},${yS - 14} ${sxIn},${yS + 14} ${sxIn + 44},${yS + 27} ${sxIn + 44},${yS - 27}" fill="${wr.isi}" stroke="${wr.tepi}" stroke-width="1.4"/>`;
    lapisanLabel.push(
      `<text x="${sxIn + 22}" y="${yS - 2}" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.5" font-weight="bold" fill="#e6f2ff">S${i + 1}</text>` +
        `<text x="${sxIn + 22}" y="${yS + 10}" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#fff">1:${t.r}</text>`
    );
  });

  plat(
    sxIn + 22,
    laneP - (T.length - 1) * TINGGI_TAHAP - 34,
    `${rantaiTeks(box)} · ${box.numOutputs} drop`,
    { anc: 'middle', uk: 10, tebal: true, warna: '#2980b9' }
  );

  const rasioDipakai = [...new Set(T.map((t) => t.r))].sort((a, b) => a - b);
  let lx = 96;
  rasioDipakai.forEach((r) => {
    const w = warnaRasio(r);
    g += `<rect x="${lx}" y="${H - 32}" width="10" height="10" rx="2" fill="${w.isi}" stroke="${w.tepi}"/>`;
    g += `<text x="${lx + 14}" y="${H - 23.5}" font-family="Arial, sans-serif" font-size="9.5" fill="#555">1:${r}</text>`;
    lx += 48;
  });

  const nLewat = baris.filter((b) => b.lewat).length;
  const petikList = baris
    .filter((b) => b.petik)
    .map((b) => String(b.core.coreId).padStart(2, '0'));
  const petikDesc = petikList.length
    ? `core ${petikList.join(', ')} dipetik`
    : 'belum ada core dipetik';
  g += `<text x="96" y="${H - 10}" font-family="Arial, sans-serif" font-size="10.5" fill="#555">${n} core · ${nLewat} lewat · ${petikDesc} · splitter ${rantaiTeks(box)} (${box.numOutputs} port)</text>`;

  g += lapisanLabel.join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${g}</svg>`;
}
