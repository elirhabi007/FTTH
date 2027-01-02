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

/**
 * Returns a map of parentCableId -> branch feeder name for every parent core
 * already tapped by another branch of the same parent feeder.
 */
export function usedParentCoresByOtherBranches(
  items: FtthItems,
  parentFeederId: number,
  excludeBranchId?: number
): Map<number, string> {
  const used = new Map<number, string>();
  anakFeeder(items, parentFeederId).forEach((branch) => {
    if (excludeBranchId !== undefined && branch.id === excludeBranchId) return;
    branch.peta.forEach((m) => {
      if (m.i !== null && m.i !== undefined && !used.has(m.i)) {
        used.set(m.i, branch.nama);
      }
    });
  });
  return used;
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

export interface ClosureCoreZone {
  cableId: number;
  coreId: number;
  nama: string;
  color: string;
  status: 'lewat' | 'dipetik' | 'output' | 'campur';
  x: number;
  y: number;
  w: number;
  h: number;
  svgW: number;
  svgH: number;
}

export interface ClosureSvgOptions {
  activeCableId?: number | null;
}

export interface ClosureDiagramResult {
  svg: string;
  zones: ClosureCoreZone[];
  width: number;
  height: number;
}

export function generateClosureDiagram(
  items: FtthItems,
  box: OdpBox,
  options: ClosureSvgOptions = {}
): ClosureDiagramResult {
  const activeCableId = options.activeCableId ?? null;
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
  const feeder =
    (tube ? feederById(items, tube.feederId) : null) ||
    (box.feederId !== null ? feederById(items, box.feederId) : null);
  const cores = items.cables.filter((c) => c.tubeId === tubeId);
  const sisiDari = (c: SpliceConnector) => ((c.dir || 'right') === 'left' ? 'kiri' : 'kanan');
  const bebas = portBebas(box);
  const T = tahapDari(box);
  const dy = dayaODP(items, box);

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

  const hasActive =
    activeCableId !== null && baris.some((b) => b.core.id === activeCableId);
  const rowOpacity = (cableId: number) =>
    hasActive && cableId !== activeCableId ? 0.25 : 1;

  const n = Math.max(baris.length, 1);
  const W = 1080;

  // Top 4 KPI summary cards
  const kpiY = 18;
  const kpiH = 54;

  // Outer housing enclosure
  const encX1 = 138;
  const encX2 = W - 138;
  const encY = kpiY + kpiH + 22;

  // Splitter cassette bay (KASET SPLITTER / TRAY 01)
  const bayX1 = encX1 + 22;
  const bayX2 = encX2 - 22;
  const bayY = encY + 26;
  const bayH = 166;

  // Splice tray cassette below splitter bay — dynamic channel height prevents overlapping return cables & SC/APC pills
  const totalPetik = baris.filter((b) => b.petik).length;
  const totalOut = baris.reduce((s, b) => s + b.keluar.length, 0);
  const OUT_LANE_PITCH = 22; // 13px SC/APC pill + 9px clear air between adjacent lanes
  const channelGap = totalOut <= 1 ? 44 : 26 + totalOut * OUT_LANE_PITCH;

  const PITCH = n <= 6 ? 28 : n <= 8 ? 24 : 20;
  const trayHeaderH = 28;
  const trayPadY = 16;
  const trayX1 = encX1 + 84;
  const trayX2 = encX2 - 84;
  const trayY = bayY + bayH + channelGap;
  const trayH = trayHeaderH + n * PITCH + trayPadY * 2;
  const trayMidY = trayY + trayHeaderH + (n * PITCH + trayPadY * 2) / 2;

  const encH = trayY + trayH + 22 - encY;
  const footerY = encY + encH + 14;
  const footerH = 34;
  const H = footerY + footerH + 16;

  const colL = trayX1 + 30;
  const colR = trayX2 - 30;
  const sleeveW = 28;
  const sleeveH = n <= 8 ? 19 : 16;
  const sleeveHalf = sleeveW / 2;
  const rowY = (i: number) => trayY + trayHeaderH + trayPadY + i * PITCH + PITCH / 2;

  const warnaFeeder = feeder ? feeder.warna : '#DC2626';
  const isWhiteHex = (hex: string) =>
    hex.toLowerCase() === '#c9c9c9' || hex.toLowerCase() === '#ffffff' || hex.toLowerCase() === '#f1f5f9';
  const readableDark = (hex: string) => (isWhiteHex(hex) ? '#E2E8F0' : hex);

  const SANS = `system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif`;
  const esc = (t: string | number | null | undefined) =>
    String(t ?? '').replace(/[<>&"']/g, (m) =>
      ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[m] || m)
    );

  // Format tube index number for tray label
  const tubeIdx = feeder
    ? Math.max(1, tubeFeeder(items, feeder.id).findIndex((t) => t.id === tubeId) + 1)
    : 1;
  const trayTag = `TRAY ${String(tubeIdx).padStart(2, '0')}`;

  // Power & loss calculations
  const powerOk = dy.ok;
  const txPower = powerOk && dy.rinci.length ? dy.rinci[0].nilai : null;
  const powerRangeTxt = powerOk
    ? dy.dayaMin !== dy.dayaMaks
      ? `${fmtDb(dy.dayaMaks)} s/d ${fmtDb(dy.dayaMin)} dBm`
      : `${fmtDb(dy.dayaKeluar)} dBm`
    : 'Belum tersambung';
  const powerTone = powerOk ? mutuDaya(items, dy.dayaMin) : null;
  const powerAccent =
    !powerTone ? '#64748B' : powerTone.tone === 'hijau' ? '#10B981' : powerTone.tone === 'jingga' ? '#F59E0B' : '#F43F5E';
  const powerTextCol =
    !powerTone ? '#94A3B8' : powerTone.tone === 'hijau' ? '#34D399' : powerTone.tone === 'jingga' ? '#FBBF24' : '#FB7185';

  let lossRangeTxt = '—';
  if (powerOk && txPower !== null) {
    const lossBest = txPower - dy.dayaMaks;
    const lossWorst = txPower - dy.dayaMin;
    const fmtL = (v: number) => `−${Math.abs(v).toFixed(2)}`;
    lossRangeTxt =
      dy.dayaMin !== dy.dayaMaks
        ? `${fmtL(lossBest)} s/d ${fmtL(lossWorst)} dB`
        : `${fmtL(lossWorst)} dB`;
  }

  // Stage label e.g. "1:2 (S1) > 1:4 (S2) · 5 Drop Ports"
  const splitterSummary =
    T.map((t, i) => `1:${t.r} (S${i + 1})`).join(' > ') +
    ` · ${box.numOutputs} Drop Port${box.numOutputs > 1 ? 's' : ''}`;

  const nLewat = baris.filter((b) => b.lewat).length;
  const nPetik = baris.filter((b) => b.petik).length;
  const nCascaded = Math.max(0, T.length - 1);
  const petikRows = baris.filter((b) => b.petik);
  const petikCores = petikRows.map((b) => String(b.core.coreId).padStart(2, '0'));
  const firstPetikCore = petikRows.length
    ? `Core ${String(petikRows[0].core.coreId).padStart(2, '0')} (${petikRows[0].core.nama})`
    : null;

  const defs = `
    <defs>
      <pattern id="bpMinor" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#94A3B8" stroke-opacity="0.06" stroke-width="0.6"/>
      </pattern>
      <pattern id="bpMajor" width="100" height="100" patternUnits="userSpaceOnUse">
        <rect width="100" height="100" fill="url(#bpMinor)"/>
        <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#94A3B8" stroke-opacity="0.11" stroke-width="0.8"/>
      </pattern>
      <radialGradient id="bgVignette" cx="50%" cy="46%" r="68%">
        <stop offset="0%" stop-color="#182334"/>
        <stop offset="100%" stop-color="#0E1522"/>
      </radialGradient>
      <linearGradient id="glandGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#64748B"/>
        <stop offset="35%" stop-color="#334155"/>
        <stop offset="70%" stop-color="#1E293B"/>
        <stop offset="100%" stop-color="#475569"/>
      </linearGradient>
      <linearGradient id="arrowFadeL" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#475569" stop-opacity="0.15"/>
        <stop offset="100%" stop-color="#94A3B8" stop-opacity="0.9"/>
      </linearGradient>
      <linearGradient id="arrowFadeR" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#94A3B8" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="#475569" stop-opacity="0.15"/>
      </linearGradient>
      <linearGradient id="trayHeaderGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#263B59"/>
        <stop offset="100%" stop-color="#1C2C44"/>
      </linearGradient>
      <linearGradient id="plcTeal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0F766E"/>
        <stop offset="100%" stop-color="#10B981"/>
      </linearGradient>
      <linearGradient id="plcBlue" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1D4ED8"/>
        <stop offset="100%" stop-color="#3B82F6"/>
      </linearGradient>
      <linearGradient id="plcPurple" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#6D28D9"/>
        <stop offset="100%" stop-color="#8B5CF6"/>
      </linearGradient>
      <linearGradient id="plcAmber" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#B45309"/>
        <stop offset="100%" stop-color="#F59E0B"/>
      </linearGradient>
      <filter id="glowTeal" x="-25%" y="-25%" width="150%" height="150%">
        <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#10B981" flood-opacity="0.28"/>
      </filter>
      <filter id="glowBlue" x="-25%" y="-25%" width="150%" height="150%">
        <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#3B82F6" flood-opacity="0.32"/>
      </filter>
      <filter id="cardDrop" x="-8%" y="-8%" width="116%" height="124%">
        <feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#020617" flood-opacity="0.4"/>
      </filter>
    </defs>`;

  let g = '';
  const overlayLayer: string[] = [];

  const drawArrowHead = (
    x: number,
    y: number,
    dir: 'right' | 'left' | 'down' | 'up',
    color: string,
    size = 4.2,
    opacity = 1
  ) => {
    const pts =
      dir === 'right'
        ? `${x - size},${y - size * 0.72} ${x},${y} ${x - size},${y + size * 0.72}`
        : dir === 'left'
        ? `${x + size},${y - size * 0.72} ${x},${y} ${x + size},${y + size * 0.72}`
        : dir === 'down'
        ? `${x - size * 0.72},${y - size} ${x},${y} ${x + size * 0.72},${y - size}`
        : `${x - size * 0.72},${y + size} ${x},${y} ${x + size * 0.72},${y + size}`;
    const opAttr = opacity < 1 ? ` opacity="${opacity}"` : '';
    return `<polygon points="${pts}" fill="${color}"${opAttr}/>`;
  };

  // Dark blueprint background & subtle grid
  g += `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#bgVignette)"/>`;
  g += `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#bpMajor)"/>`;

  // 1. Four top KPI cards with crisp left colored accent stripes
  const drawKpiCard = (
    x: number,
    w: number,
    label: string,
    value: string,
    accent: string,
    valColor = '#F1F5F9'
  ) => {
    const clipId = `kpiClip_${Math.round(x)}`;
    g += `<clipPath id="${clipId}"><rect x="${x}" y="${kpiY}" width="${w}" height="${kpiH}" rx="7"/></clipPath>`;
    g += `<rect x="${x}" y="${kpiY}" width="${w}" height="${kpiH}" rx="7" fill="#182233" fill-opacity="0.92" stroke="#2D3B52" stroke-width="1"/>`;
    g += `<g clip-path="url(#${clipId})"><rect x="${x}" y="${kpiY}" width="3.5" height="${kpiH}" fill="${accent}"/></g>`;
    g += `<text x="${x + 15}" y="${kpiY + 20}" font-family="${SANS}" font-size="8" font-weight="600" letter-spacing="0.7" fill="#94A3B8">${esc(
      label
    )}</text>`;
    g += `<text x="${x + 15}" y="${kpiY + 39}" font-family="${SANS}" font-size="11.8" font-weight="600" fill="${valColor}">${esc(
      value
    )}</text>`;
  };

  const kpiGap = 14;
  const kpiWidths = [242, 290, 240, 218]; // sums to 990 + 42 = 1032 (24..1056)
  let kx = 24;
  drawKpiCard(
    kx,
    kpiWidths[0],
    feeder ? feeder.nama.toUpperCase().slice(0, 24) : 'FEEDER UTAMA',
    tube ? `${tube.nama} · ${n} Core` : `${n} Core`,
    '#3B82F6'
  );
  kx += kpiWidths[0] + kpiGap;
  drawKpiCard(kx, kpiWidths[1], 'SPLITTER', splitterSummary, '#38BDF8');
  kx += kpiWidths[1] + kpiGap;
  drawKpiCard(kx, kpiWidths[2], 'EST. DAYA KELUAR', powerRangeTxt, powerAccent, powerTextCol);
  kx += kpiWidths[2] + kpiGap;
  drawKpiCard(kx, kpiWidths[3], 'EST. LOSS TOTAL', lossRangeTxt, '#F43F5E', '#FB7185');

  // 2. Outer Housing Closure frame
  g += `<rect x="${encX1}" y="${encY}" width="${encX2 - encX1}" height="${encH}" rx="12" fill="#131C2B" fill-opacity="0.78" stroke="#3B4D67" stroke-width="1.2" filter="url(#cardDrop)"/>`;
  g += `<text x="${encX1 + 18}" y="${encY + 17}" font-family="${SANS}" font-size="8.2" font-weight="600" letter-spacing="0.8" fill="#94A3B8">HOUSING CLOSURE (ODP CLOSURE)</text>`;

  // 3. Upper Splitter Cassette Bay (KASET SPLITTER / TRAY 01)
  g += `<rect x="${bayX1}" y="${bayY}" width="${bayX2 - bayX1}" height="${bayH}" rx="8" fill="#182233" fill-opacity="0.75" stroke="#2F4059" stroke-width="1"/>`;
  g += `<text x="${bayX1 + 16}" y="${bayY + 17}" font-family="${SANS}" font-size="7.6" font-weight="600" letter-spacing="0.7" fill="#94A3B8">KASET SPLITTER / ${trayTag}</text>`;

  const modCy = bayY + 86;

  // Stage geometry matching the user's exact 440x310 splitter SVG coordinates
  // Local span: left SC/APC port edge x=28, body x=64..376 (center 220), right port edge x=412, center y=155
  const SPLIT_PORT_L = 28;
  const SPLIT_PORT_R = 412;
  const SPLIT_SPAN_X = SPLIT_PORT_R - SPLIT_PORT_L; // 384
  const SPLIT_CY = 155;

  const getRightPortLocalCenters = (r: number): Array<{ y: number; h: number }> => {
    if (r <= 1) return [{ y: 155, h: 36 }];
    if (r === 2) {
      // Exact connector positions from user SVG: y=49..85 (cy=67) and y=225..261 (cy=243)
      return [
        { y: 67, h: 36 },
        { y: 243, h: 36 },
      ];
    }
    const count = Math.min(8, r);
    const h = count <= 4 ? 30 : Math.max(18, Math.floor(216 / count) - 4);
    const topY = count <= 4 ? 58 : 42;
    const botY = count <= 4 ? 252 : 268;
    const out: Array<{ y: number; h: number }> = [];
    for (let k = 0; k < count; k++) {
      out.push({ y: topY + (k / (count - 1)) * (botY - topY), h });
    }
    return out;
  };

  const nStages = Math.max(1, T.length);
  const stageLeftBound = colL + 18; // clears blue vertical tap riser rising at colL
  const stageRightBound = bayX2 - 36;
  const availW = stageRightBound - stageLeftBound;
  const minGap = nStages > 1 ? (nStages === 2 ? 176 : 96) : 0;
  const maxScaleByWidth = (availW - (nStages - 1) * minGap) / (nStages * SPLIT_SPAN_X);
  const splitScale =
    nStages === 1
      ? Math.min(0.42, Math.max(0.28, maxScaleByWidth))
      : nStages === 2
      ? Math.min(0.38, Math.max(0.26, maxScaleByWidth))
      : Math.min(0.32, Math.max(0.24, maxScaleByWidth));
  const unitW = SPLIT_SPAN_X * splitScale;
  const stageGap =
    nStages > 1
      ? Math.min(184, Math.max(64, nStages === 2 ? 176 : (availW - nStages * unitW) / (nStages - 1)))
      : 0;
  const totalStagesW = unitW * nStages + stageGap * (nStages - 1);
  const bayMidX = (bayX1 + bayX2) / 2;
  const stagesStartX = Math.max(
    stageLeftBound,
    Math.min(stageRightBound - totalStagesW, bayMidX - totalStagesW / 2)
  );

  const stagePos = T.map((t, i) => {
    const xIn = stagesStartX + i * (unitW + stageGap);
    const xOut = xIn + unitW;
    const tx = xIn - SPLIT_PORT_L * splitScale;
    const ty = modCy - SPLIT_CY * splitScale;
    const outPorts = getRightPortLocalCenters(t.r).map((p) => ty + p.y * splitScale);
    return {
      xIn,
      xOut,
      tx,
      ty,
      y: modCy,
      scale: splitScale,
      outPorts,
    };
  });

  // Compute port-out Y anchor for cascade/pass-through links from each stage
  const getStagePortY = (stageIdx: number, portIdx: number) => {
    const sp = stagePos[stageIdx];
    if (!sp) return modCy;
    if (sp.outPorts[portIdx] !== undefined) return sp.outPorts[portIdx];
    return sp.outPorts[sp.outPorts.length - 1] ?? modCy;
  };

  // Draw dashed orthogonal cascade links directly from source SC/APC output port into next stage SC/APC input port
  T.forEach((t, i) => {
    if (t.dari >= 0 && stagePos[t.dari]) {
      const src = stagePos[t.dari];
      const dst = stagePos[i];
      const yCascade = getStagePortY(t.dari, t.dariPort);
      const loss = RUGI_SPLITTER[t.r] ?? 0;
      const dropXRef = src.xOut + Math.min(82, Math.max(46, (dst.xIn - src.xOut) * 0.5));
      const elbowX = Math.min(dst.xIn - 22, dropXRef + 18);
      const labelMidX = (elbowX + dst.xIn) / 2;

      const cascadePath =
        Math.abs(yCascade - dst.y) > 2
          ? `M ${src.xOut} ${yCascade} H ${elbowX} V ${dst.y} H ${dst.xIn - 4}`
          : `M ${src.xOut} ${yCascade} H ${dst.xIn - 4}`;

      g += `<path d="${cascadePath}" stroke="#64748B" stroke-width="1.25" stroke-dasharray="3.5 3" fill="none" stroke-linejoin="round"/>`;
      g += drawArrowHead(dst.xIn - 1, dst.y, 'right', '#94A3B8', 3.9);
      g += `<text x="${src.xOut + 6}" y="${yCascade - 5}" font-family="${SANS}" font-size="6.8" font-weight="500" fill="#94A3B8">OUT ${
        t.dariPort + 1
      }: Cascade</text>`;
      g += `<text x="${labelMidX}" y="${dst.y - 8}" text-anchor="middle" font-family="${SANS}" font-size="7" font-weight="600" fill="#CBD5E1">S${
        t.dari + 1
      }-${t.dariPort + 1}</text>`;
      g += `<text x="${labelMidX}" y="${dst.y + 12}" text-anchor="middle" font-family="${SANS}" font-size="6.6" font-weight="400" fill="#64748B">(−${loss.toFixed(
        1
      )} dB loss)</text>`;
    }
  });

  // Render exact user-provided splitter design: green SC/APC connectors + rounded trapezoid (#263849 / #5e7184) + loss badge
  T.forEach((t, i) => {
    const pos = stagePos[i];
    const loss = RUGI_SPLITTER[t.r] ?? 0;
    const rightPorts = getRightPortLocalCenters(t.r);

    let inTxt = 'In: Belum tersambung';
    if (t.dari === -1) {
      inTxt = firstPetikCore ? `In: ${firstPetikCore}` : 'In: Feeder Utama';
    } else {
      inTxt = `In: from S${t.dari + 1} OUT ${t.dariPort + 1}`;
    }
    if (inTxt.length > 26) inTxt = inTxt.slice(0, 25) + '…';

    let sp = `<g transform="translate(${pos.tx.toFixed(2)}, ${pos.ty.toFixed(2)}) scale(${pos.scale.toFixed(4)})" filter="url(#cardDrop)">`;
    // Konektor SC/APC Hijau - Input (Kiri)
    sp += `<g>`;
    sp += `<rect x="28" y="137" width="38" height="36" rx="2" fill="#2ebd6b" stroke="#162230" stroke-width="2"/>`;
    sp += `<rect x="52" y="137" width="6" height="36" fill="#1e8e4e"/>`;
    sp += `</g>`;

    // Konektor SC/APC Hijau - Output (Kanan)
    rightPorts.forEach((p) => {
      const py = p.y - p.h / 2;
      sp += `<g>`;
      sp += `<rect x="374" y="${py.toFixed(1)}" width="38" height="${p.h}" rx="2" fill="#2ebd6b" stroke="#162230" stroke-width="2"/>`;
      sp += `<rect x="398" y="${py.toFixed(1)}" width="6" height="${p.h}" fill="#1e8e4e"/>`;
      sp += `</g>`;
    });

    // Bodi Splitter Trapesium Sudut Membulat
    sp += `<path d="M 82 78 L 354 20 Q 376 16 376 38 L 376 272 Q 376 294 354 290 L 82 232 Q 64 228 64 210 L 64 100 Q 64 82 82 78 Z" fill="#263849" stroke="#5e7184" stroke-width="4.5" stroke-linejoin="round"/>`;

    // Judul Utama
    sp += `<text x="220" y="112" text-anchor="middle" font-family="${SANS}" fill="#f8fafc" font-size="25" font-weight="700" letter-spacing="0.01em">S${
      i + 1
    } — SPLITTER 1:${t.r}</text>`;

    // Subjudul Tipe
    sp += `<text x="220" y="142" text-anchor="middle" font-family="${SANS}" fill="#e2e8f0" font-size="20" font-weight="400">(PLC / Balanced)</text>`;

    // Badge Loss
    sp += `<rect x="138" y="160" width="164" height="36" rx="6" fill="#3e5163"/>`;
    sp += `<text x="220" y="184" text-anchor="middle" font-family="${SANS}" fill="#e2e8f0" font-size="18.5" font-weight="500">Loss: -${loss.toFixed(
      1
    )} dB</text>`;

    // Keterangan Input
    sp += `<text x="220" y="224" text-anchor="middle" font-family="${SANS}" fill="#cbd5e1" font-size="18" font-weight="400">${esc(
      inTxt
    )}</text>`;
    sp += `</g>`;
    g += sp;
  });

  // 4. Lower Splice Tray Cassette (TUBE X (COLOR) — N CORE CASING / SPLICE TRAY)
  g += `<rect x="${trayX1}" y="${trayY}" width="${trayX2 - trayX1}" height="${trayH}" rx="8" fill="#162030" stroke="#3B4C66" stroke-width="1.1" filter="url(#cardDrop)"/>`;
  g += `<path d="M ${trayX1} ${trayY + 8} Q ${trayX1} ${trayY} ${trayX1 + 8} ${trayY} H ${
    trayX2 - 8
  } Q ${trayX2} ${trayY} ${trayX2} ${trayY + 8} V ${trayY + trayHeaderH} H ${trayX1} Z" fill="url(#trayHeaderGrad)"/>`;
  g += `<line x1="${trayX1}" y1="${trayY + trayHeaderH}" x2="${trayX2}" y2="${trayY + trayHeaderH}" stroke="#334A6B" stroke-width="0.9"/>`;

  const trayHeading = `${(tube ? tube.nama : 'Tube 1').toUpperCase()} — ${n} CORE CASING / SPLICE TRAY`;
  g += `<text x="${(trayX1 + trayX2) / 2}" y="${trayY + 17.5}" text-anchor="middle" font-family="${SANS}" font-size="8.8" font-weight="600" letter-spacing="0.5" fill="#E2E8F0">${esc(
    trayHeading
  )}</text>`;

  // 5. Left & right UPSTREAM / DOWNSTREAM directional arrows + threaded gland boots + multi-color fan-outs
  const drawTrunkSide = (side: 'left' | 'right') => {
    const isL = side === 'left';
    const xGland = isL ? encX1 - 12 : encX2 - 12;
    const tx = isL ? 78 : W - 78;

    // Role labels
    g += `<text x="${tx}" y="${trayMidY - 22}" text-anchor="middle" font-family="${SANS}" font-size="9.5" font-weight="600" letter-spacing="0.5" fill="#F1F5F9">${
      isL ? 'FROM OLT' : 'TO NEXT CLOSURE'
    }</text>`;
    g += `<text x="${tx}" y="${trayMidY - 10}" text-anchor="middle" font-family="${SANS}" font-size="7.4" font-weight="500" letter-spacing="0.6" fill="#94A3B8">${
      isL ? 'UPSTREAM' : 'DOWNSTREAM'
    }</text>`;

    // Sleek broad directional flow arrow into / out of gland
    if (isL) {
      g += `<polygon points="18,${trayMidY - 3} ${encX1 - 24},${trayMidY - 3} ${encX1 - 24},${
        trayMidY - 8
      } ${encX1 - 14},${trayMidY} ${encX1 - 24},${trayMidY + 8} ${encX1 - 24},${trayMidY + 3} 18,${
        trayMidY + 3
      }" fill="url(#arrowFadeL)"/>`;
    } else {
      g += `<polygon points="${encX2 + 16},${trayMidY - 3} ${W - 28},${trayMidY - 3} ${W - 28},${
        trayMidY - 8
      } ${W - 18},${trayMidY} ${W - 28},${trayMidY + 8} ${W - 28},${trayMidY + 3} ${encX2 + 16},${
        trayMidY + 3
      }" fill="url(#arrowFadeR)"/>`;
    }
    g += `<text x="${tx}" y="${trayMidY + 24}" text-anchor="middle" font-family="${SANS}" font-size="7.6" font-weight="400" fill="#94A3B8">(${esc(
      feeder ? feeder.nama : 'Feeder Utama'
    )})</text>`;

    // Realistic threaded rubber gland boot
    g += `<rect x="${xGland}" y="${trayMidY - 15}" width="24" height="30" rx="3" fill="url(#glandGrad)" stroke="#0F172A" stroke-width="0.9"/>`;
    g += `<line x1="${xGland + 5}" y1="${trayMidY - 15}" x2="${xGland + 5}" y2="${trayMidY + 15}" stroke="#64748B" stroke-width="1"/>`;
    g += `<line x1="${xGland + 10}" y1="${trayMidY - 15}" x2="${xGland + 10}" y2="${trayMidY + 15}" stroke="#1E293B" stroke-width="1.2"/>`;
    g += `<line x1="${xGland + 15}" y1="${trayMidY - 15}" x2="${xGland + 15}" y2="${trayMidY + 15}" stroke="#64748B" stroke-width="1"/>`;
    g += `<rect x="${isL ? xGland + 20 : xGland - 3}" y="${trayMidY - 18}" width="7" height="36" rx="2" fill="#475569" stroke="#1E293B" stroke-width="0.8"/>`;
  };
  drawTrunkSide('left');
  drawTrunkSide('right');

  // Individual multi-color fiber fan-out directly from both gland boots into sleeves
  const fanStartL = encX1 + 15;
  const fanStartR = encX2 - 15;
  baris.forEach((b, i) => {
    const y = rowY(i);
    const isAct = hasActive && b.core.id === activeCableId;
    const op = rowOpacity(b.core.id);
    const strokeCol = readableDark(b.core.color);
    const spreadY = trayMidY + (i - (n - 1) / 2) * (n <= 6 ? 3.5 : 2.2);
    const w = isAct ? 2.4 : 1.7;

    g += `<path d="M ${fanStartL} ${spreadY} C ${fanStartL + 34} ${spreadY} ${
      colL - sleeveHalf - 34
    } ${y} ${colL - sleeveHalf} ${y}" stroke="${esc(strokeCol)}" stroke-width="${w}" fill="none" opacity="${
      op * 0.92
    }"/>`;
    g += `<path d="M ${fanStartR} ${spreadY} C ${fanStartR - 34} ${spreadY} ${
      colR + sleeveHalf + 34
    } ${y} ${colR + sleeveHalf} ${y}" stroke="${esc(strokeCol)}" stroke-width="${w}" fill="none" opacity="${
      op * 0.92
    }"/>`;
  });

  // Active core highlight zones & thin glowing row band
  const zones: ClosureCoreZone[] = [];
  baris.forEach((b, i) => {
    const y = rowY(i);
    const bandY = y - PITCH / 2 + 2;
    const bandH = PITCH - 4;
    const status: ClosureCoreZone['status'] =
      b.petik && b.keluar.length
        ? 'campur'
        : b.petik
        ? 'dipetik'
        : b.keluar.length
        ? 'output'
        : 'lewat';
    zones.push({
      cableId: b.core.id,
      coreId: b.core.coreId,
      nama: b.core.nama,
      color: b.core.color,
      status,
      x: trayX1 + 8,
      y: bandY,
      w: trayX2 - trayX1 - 16,
      h: bandH,
      svgW: W,
      svgH: H,
    });

    if (hasActive && b.core.id === activeCableId) {
      const hlColor = readableDark(b.core.color);
      g += `<rect x="${trayX1 + 8}" y="${bandY}" width="${trayX2 - trayX1 - 16}" height="${bandH}" rx="5" fill="${esc(
        hlColor
      )}" fill-opacity="0.11" stroke="${esc(hlColor)}" stroke-width="1" stroke-opacity="0.72"/>`;
    }
  });

  // 6. Core rows, splice sleeves, DIPETIK (TAP) routing & non-overlapping multi-lane SC/APC return bus
  let petikLane = 0;

  // Color palette keeps single return path emerald (#34D399) and separates multi-lane cables clearly
  const outPalette = [
    { stroke: '#34D399', pillBg: '#0F766E', pillBorder: '#34D399', text: '#6EE7B7' },
    { stroke: '#38BDF8', pillBg: '#0C4A6E', pillBorder: '#38BDF8', text: '#7DD3FC' },
    { stroke: '#A78BFA', pillBg: '#4C1D95', pillBorder: '#A78BFA', text: '#DDD6FE' },
    { stroke: '#FBBF24', pillBg: '#78350F', pillBorder: '#FBBF24', text: '#FDE68A' },
    { stroke: '#FB7185', pillBg: '#881337', pillBorder: '#FB7185', text: '#FECDD3' },
    { stroke: '#2DD4BF', pillBg: '#115E59', pillBorder: '#2DD4BF', text: '#99F6E4' },
  ];

  interface OutRouteItem {
    rowIdx: number;
    y: number;
    xR: number;
    k: (typeof baris)[number]['keluar'][number];
    stageIdx: number;
    stage: (typeof stagePos)[number];
    portSlotIdx: number;
    outY: number;
    outDbm: string;
    isAct: boolean;
    op: number;
    laneIdx: number;
    dropX: number;
    trayDropX: number;
    channelY: number;
  }

  const outRoutes: OutRouteItem[] = [];

  baris.forEach((b, i) => {
    const y = rowY(i);
    const xL = colL + sleeveHalf;
    const xR = colR - sleeveHalf;
    const isAct = hasActive && b.core.id === activeCableId;
    const op = rowOpacity(b.core.id);
    const strokeCol = readableDark(b.core.color);

    if (b.lewat) {
      // Continuous straight-through fiber + heat-shrink sleeve + "Lewat / Splice" capsule
      g += `<line x1="${xL}" y1="${y}" x2="${xR}" y2="${y}" stroke="${esc(strokeCol)}" stroke-width="${
        isAct ? 2.4 : 1.75
      }" opacity="${op}"/>`;
      const cx = (xL + xR) / 2;
      g += `<g opacity="${op}">`;
      // Heat-shrink splice sleeve on left of center
      g += `<rect x="${cx - 46}" y="${y - 5.5}" width="38" height="11" rx="5.5" fill="#0C3B32" stroke="#10B981" stroke-width="0.9"/>`;
      g += `<circle cx="${cx - 27}" cy="${y}" r="2" fill="#34D399"/>`;
      // Matching "Lewat / Splice" pill beside sleeve
      g += `<rect x="${cx - 2}" y="${y - 6}" width="54" height="12" rx="3" fill="#0E2C26" stroke="#10B981" stroke-width="0.8"/>`;
      g += `<text x="${cx + 25}" y="${y + 2.6}" text-anchor="middle" font-family="${SANS}" font-size="7.1" font-weight="500" fill="#6EE7B7">Lewat / Splice</text>`;
      g += `</g>`;
    } else {
      // Dashed faint continuation inside tray for tapped / output core
      g += `<line x1="${xL}" y1="${y}" x2="${xR}" y2="${y}" stroke="${esc(
        strokeCol
      )}" stroke-width="1.2" stroke-dasharray="3.5 3.5" opacity="${(op * 0.35).toFixed(2)}"/>`;
    }

    if (b.petik && stagePos[0]) {
      const s0 = stagePos[0];
      const useLeftCorridor = totalPetik > 1 || i > 0;
      const tapRiserX = useLeftCorridor ? trayX1 - 12 - petikLane * 10 : colL;
      const tapEntryY = totalPetik > 1 ? s0.y + (petikLane - (totalPetik - 1) / 2) * 5 : s0.y;
      petikLane += 1;

      const pathD = useLeftCorridor
        ? `M ${colL - sleeveHalf} ${y} H ${tapRiserX} V ${tapEntryY} H ${s0.xIn - 4}`
        : `M ${tapRiserX} ${y - sleeveH / 2} V ${tapEntryY} H ${s0.xIn - 4}`;
      g += `<path d="${pathD}" stroke="#0E1522" stroke-width="${isAct ? 5.2 : 4.2}" fill="none" stroke-linejoin="round" opacity="${op}"/>`;
      g += `<path d="${pathD}" stroke="${esc(strokeCol)}" stroke-width="${
        isAct ? 2.5 : 1.9
      }" fill="none" stroke-linejoin="round" opacity="${op}"/>`;
      g += drawArrowHead(s0.xIn - 1, tapEntryY, 'right', strokeCol, 4.1, op);
      g += `<circle cx="${xL}" cy="${y}" r="3.2" fill="#EF4444" stroke="#0F172A" stroke-width="0.9" opacity="${op}"/>`;

      // "DIPETIK (TAP)" dark maroon pill right beside core sleeve
      overlayLayer.push(
        `<g opacity="${op}">` +
          `<rect x="${xL + 10}" y="${y - 6.5}" width="64" height="13" rx="6.5" fill="#3D141C" stroke="#EF4444" stroke-width="0.85"/>` +
          `<text x="${xL + 42}" y="${y + 2.6}" text-anchor="middle" font-family="${SANS}" font-size="6.8" font-weight="600" letter-spacing="0.2" fill="#FCA5A5">DIPETIK (TAP)</text>` +
          `</g>`
      );

      // Subtle caption underneath S1 (only once for the primary tapped core)
      if (petikLane === 1) {
        const tapCaption =
          totalPetik > 1
            ? `Dipetik | ${totalPetik} Core (${petikCores.join(', ')})`
            : `Dipetik | Tap from Core ${String(b.core.coreId).padStart(2, '0')}`;
        overlayLayer.push(
          `<text x="${(s0.xIn + s0.xOut) / 2}" y="${bayY + bayH - 11}" text-anchor="middle" font-family="${SANS}" font-size="7" font-weight="500" fill="#94A3B8" opacity="${op}">${esc(
            tapCaption
          )}</text>`
        );
      }
    }

    b.keluar.forEach((k) => {
      const stageIdx = stagePos[k.tahap] ? k.tahap : 0;
      const stage = stagePos[stageIdx];
      if (!stage) return;
      const freeSlot = bebas[k.idx];
      const portSlotIdx = freeSlot ? freeSlot.port : 0;
      const outY = getStagePortY(stageIdx, portSlotIdx);
      const outPort = dy.ok ? dy.port.find((p) => p.idx === k.idx) : null;
      const outDbm = outPort && outPort.daya !== null ? `${fmtDb(outPort.daya)} dBm` : '';
      outRoutes.push({
        rowIdx: i,
        y,
        xR,
        k,
        stageIdx,
        stage,
        portSlotIdx,
        outY,
        outDbm,
        isAct,
        op,
        laneIdx: 0,
        dropX: 0,
        trayDropX: 0,
        channelY: 0,
      });
    });
  });

  // Sort outgoing routes cleanly by (stage left->right, port Y top->bottom) so lanes don't braid
  outRoutes.sort((a, b) => a.stageIdx - b.stageIdx || a.outY - b.outY || a.rowIdx - b.rowIdx);

  // Assign vertical dropX per stage so wires exiting the same stage stay cleanly separated
  const byStage = new Map<number, OutRouteItem[]>();
  outRoutes.forEach((r) => {
    const arr = byStage.get(r.stageIdx) || [];
    arr.push(r);
    byStage.set(r.stageIdx, arr);
  });

  byStage.forEach((group, sIdx) => {
    const nextStage = stagePos[sIdx + 1];
    group.forEach((r, idx) => {
      if (nextStage) {
        // Inter-stage output (e.g. S1 pass-through): drop cleanly left of the cascade elbow
        const maxOffset = Math.min(82, Math.max(48, (nextStage.xIn - r.stage.xOut) * 0.5));
        r.dropX = r.stage.xOut + Math.max(30, maxOffset - idx * 14);
      } else {
        // Rightmost stage output (e.g. S2 or single 1:8): route into the wide right corridor up to bayX2 - 14
        // Upper port drops furthest right (matches upper channelY), creating zero crossings inside the corridor!
        const rightEdge = bayX2 - 14;
        const minDrop = r.stage.xOut + 24;
        const step = group.length > 1 ? Math.min(14, Math.max(8, (rightEdge - minDrop) / group.length)) : 14;
        r.dropX = Math.max(minDrop, rightEdge - idx * step);
      }
    });
  });

  // Assign unique trayDropX ordered by destination rowIdx ascending (top row drops furthest right -> zero label crossing!)
  const byRow = [...outRoutes].sort((a, b) => a.rowIdx - b.rowIdx || a.stageIdx - b.stageIdx);
  byRow.forEach((r, idx) => {
    const rightAnchor = totalOut === 1 ? trayX2 - 126 : r.xR - 74;
    const minTrayDrop = (colL + sleeveHalf + colR - sleeveHalf) / 2 + 64; // always right of "Lewat / Splice" pills
    const step = byRow.length > 1 ? Math.min(18, Math.max(10, (rightAnchor - minTrayDrop) / Math.max(1, byRow.length - 1))) : 0;
    r.trayDropX = Math.max(minTrayDrop, rightAnchor - idx * step);
  });

  // Assign unique horizontal channelY lanes (22px pitch) — never overlaps SC/APC pills!
  // Inter-stage (S1) returns occupy lower lanes closer to the tray so they don't slice through S2 horizontal lanes;
  // rightmost stage (S2) returns keep top-to-bottom port order above them.
  const channelOrder = [...outRoutes].sort((a, b) => {
    const aIsLast = !stagePos[a.stageIdx + 1] ? 1 : 0;
    const bIsLast = !stagePos[b.stageIdx + 1] ? 1 : 0;
    if (aIsLast !== bIsLast) return bIsLast - aIsLast; // rightmost stage gets upper lanes (smaller Y)
    return a.outY - b.outY || a.rowIdx - b.rowIdx;
  });
  channelOrder.forEach((r, idx) => {
    r.laneIdx = idx;
    r.channelY =
      totalOut === 1
        ? trayY - Math.round(channelGap / 2)
        : trayY - 18 - (totalOut - 1 - idx) * OUT_LANE_PITCH;
  });

  // Draw all return wire paths first so SC/APC pills and labels always render cleanly above crossing wires
  outRoutes.forEach((r) => {
    const pal = totalOut === 1 ? outPalette[0] : outPalette[r.laneIdx % outPalette.length];
    const pathD = `M ${r.stage.xOut} ${r.outY} H ${r.dropX} V ${r.channelY} H ${r.trayDropX} V ${r.y} H ${r.xR - 2}`;
    g += `<path d="${pathD}" stroke="#0E1522" stroke-width="${r.isAct ? 5.2 : 4.2}" fill="none" stroke-linejoin="round" opacity="${r.op}"/>`;
    g += `<path d="${pathD}" stroke="${pal.stroke}" stroke-width="${
      r.isAct ? 2.4 : 1.85
    }" fill="none" stroke-linejoin="round" opacity="${r.op}"/>`;
    g += `<circle cx="${r.xR}" cy="${r.y}" r="3.2" fill="#3B82F6" stroke="#0F172A" stroke-width="0.9" opacity="${r.op}"/>`;
  });

  // Draw OUT labels, staggered SC/APC pills, and return-leg sleeve labels in overlayLayer
  const stageLabelCount = new Map<number, number>();
  outRoutes.forEach((r) => {
    const pal = totalOut === 1 ? outPalette[0] : outPalette[r.laneIdx % outPalette.length];
    const group = byStage.get(r.stageIdx) || [r];
    const stageCount = group.length;
    const sIdxSeen = stageLabelCount.get(r.stageIdx) ?? 0;
    stageLabelCount.set(r.stageIdx, sIdxSeen + 1);

    // Stage connector exit label (lifted cleanly above wire halo with crisp dark outline)
    const isInterStage = Boolean(stagePos[r.stageIdx + 1]);
    if (isInterStage && stageCount === 1) {
      overlayLayer.push(
        `<g opacity="${r.op}">` +
          `<text x="${r.stage.xOut + 6}" y="${r.outY - 6}" font-family="${SANS}" font-size="6.8" font-weight="500" fill="#CBD5E1" paint-order="stroke" stroke="#182233" stroke-width="2.6">OUT ${
            r.portSlotIdx + 1
          }: Pass-through</text>` +
          (r.outDbm
            ? `<text x="${r.stage.xOut + 6}" y="${r.outY + 10.5}" font-family="${SANS}" font-size="6.8" font-weight="500" fill="${pal.text}" paint-order="stroke" stroke="#182233" stroke-width="2.6">${esc(
                r.outDbm
              )}</text>`
            : '') +
          `</g>`
      );
    } else {
      const lbl = r.outDbm ? `${r.k.label} · ${r.outDbm}` : r.k.label;
      overlayLayer.push(
        `<text x="${r.stage.xOut + 6}" y="${r.outY - 5.5}" font-family="${SANS}" font-size="6.5" font-weight="500" fill="${pal.text}" paint-order="stroke" stroke="#182233" stroke-width="2.8" opacity="${r.op}">${esc(
          lbl
        )}</text>`
      );
    }

    // Staggered SC/APC connector pill seated on each dedicated horizontal lane (widely spread per stage group)
    const pillTxt = totalOut === 1 ? 'SC/APC' : `SC/APC · ${r.k.label}`;
    const pillW = totalOut === 1 ? 48 : Math.max(66, Math.min(82, pillTxt.length * 5 + 14));
    const spanL = Math.min(r.dropX, r.trayDropX);
    const spanR = Math.max(r.dropX, r.trayDropX);
    const usableL = spanL + pillW / 2 + 10;
    const usableR = spanR - pillW / 2 - 10;
    let scX = (spanL + spanR) / 2;
    if (stageCount > 1 && usableR > usableL) {
      const frac = sIdxSeen / Math.max(1, stageCount - 1);
      // Alternate left->right across the horizontal runway for maximum visual separation
      const spreadFrac = 0.08 + (stageCount % 2 === 0 ? frac : 1 - frac) * 0.84;
      scX = usableL + spreadFrac * (usableR - usableL);
    } else if (totalOut > 1 && usableR > usableL) {
      scX = isInterStage ? usableL + (usableR - usableL) * 0.38 : usableL + (usableR - usableL) * 0.62;
    }

    overlayLayer.push(
      `<g opacity="${r.op}">` +
        `<rect x="${(scX - pillW / 2).toFixed(1)}" y="${(r.channelY - 6.5).toFixed(1)}" width="${pillW}" height="13" rx="3" fill="${pal.pillBg}" stroke="${pal.pillBorder}" stroke-width="0.95"/>` +
        `<text x="${scX.toFixed(1)}" y="${(r.channelY + 2.6).toFixed(1)}" text-anchor="middle" font-family="${SANS}" font-size="6.7" font-weight="600" letter-spacing="0.3" fill="#FFFFFF">${esc(
          pillTxt
        )}</text>` +
        `</g>`
    );

    // Return-leg label above horizontal line entering right sleeve
    const retTxt = totalOut === 1 ? `${r.k.label} / Lanjut Feeder` : `${r.k.label} → Feeder`;
    overlayLayer.push(
      `<text x="${((r.trayDropX + r.xR) / 2).toFixed(1)}" y="${r.y - 6}" text-anchor="middle" font-family="${SANS}" font-size="6.6" font-weight="500" fill="#CBD5E1" opacity="${r.op}">${esc(
        retTxt
      )}</text>`
    );
  });

  // 7. Left & right colored core sleeve holders (01..N)
  baris.forEach((b, i) => {
    const y = rowY(i);
    const no = String(b.core.coreId).padStart(2, '0');
    const isAct = hasActive && b.core.id === activeCableId;
    const op = rowOpacity(b.core.id);
    const swCol = b.core.color;
    const borderCol = isAct ? readableDark(b.core.color) : '#475569';
    const borderW = isAct ? '1.3' : '0.8';

    const lx = colL - sleeveHalf;
    const sy = y - sleeveH / 2;
    g += `<g opacity="${op}">`;
    g += `<rect x="${lx}" y="${sy}" width="${sleeveW}" height="${sleeveH}" rx="3" fill="#1E293B" stroke="${borderCol}" stroke-width="${borderW}"/>`;
    g += `<rect x="${lx + 0.6}" y="${sy + 0.6}" width="6" height="${sleeveH - 1.2}" rx="2" fill="${esc(swCol)}"/>`;
    g += `<text x="${lx + 17.5}" y="${y + 3.2}" text-anchor="middle" font-family="${SANS}" font-size="8.6" font-weight="600" fill="#F1F5F9">${no}</text>`;

    const rx = colR - sleeveHalf;
    g += `<rect x="${rx}" y="${sy}" width="${sleeveW}" height="${sleeveH}" rx="3" fill="#1E293B" stroke="${borderCol}" stroke-width="${borderW}"/>`;
    g += `<rect x="${rx + sleeveW - 6.6}" y="${sy + 0.6}" width="6" height="${sleeveH - 1.2}" rx="2" fill="${esc(swCol)}"/>`;
    g += `<text x="${rx + 11.5}" y="${y + 3.2}" text-anchor="middle" font-family="${SANS}" font-size="8.6" font-weight="600" fill="#F1F5F9">${no}</text>`;
    g += `</g>`;
  });

  // 8. Bottom dark legend strip matching the reference verbatim
  g += `<rect x="24" y="${footerY}" width="${W - 48}" height="${footerH}" rx="7" fill="#141D2C" stroke="#2A384D" stroke-width="0.9"/>`;
  let lx = 36;
  const ly = footerY + footerH / 2;

  T.forEach((t, i) => {
    g += `<rect x="${lx}" y="${ly - 7}" width="48" height="14" rx="3" fill="#263849" stroke="#5e7184" stroke-width="1"/>`;
    g += `<rect x="${lx + 1.2}" y="${ly - 5.5}" width="3.5" height="11" rx="0.8" fill="#2ebd6b"/>`;
    g += `<text x="${lx + 26}" y="${ly + 2.7}" text-anchor="middle" font-family="${SANS}" font-size="7.3" font-weight="600" fill="#f8fafc">S${
      i + 1
    } 1:${t.r}</text>`;
    lx += 56;
  });

  g += `<rect x="${lx}" y="${ly - 3.5}" width="16" height="7" rx="3.5" fill="#0C3B32" stroke="#10B981" stroke-width="0.8"/>`;
  g += `<circle cx="${lx + 8}" cy="${ly}" r="1.4" fill="#34D399"/>`;
  g += `<text x="${lx + 22}" y="${ly + 2.8}" font-family="${SANS}" font-size="8" font-weight="500" fill="#CBD5E1">Lewat / Splice</text>`;
  lx += 92;

  g += `<circle cx="${lx + 4}" cy="${ly}" r="3.2" fill="#EF4444"/>`;
  g += `<text x="${lx + 12}" y="${ly + 2.8}" font-family="${SANS}" font-size="8" font-weight="500" fill="#CBD5E1">Dipetik (Tap)</text>`;
  lx += 78;

  g += `<circle cx="${lx + 4}" cy="${ly}" r="3.2" fill="#3B82F6"/>`;
  g += `<text x="${lx + 12}" y="${ly + 2.8}" font-family="${SANS}" font-size="8" font-weight="500" fill="#CBD5E1">Output</text>`;
  lx += 50;

  g += `<rect x="${lx}" y="${ly - 4}" width="18" height="8" rx="2.5" fill="#0F766E" stroke="#34D399" stroke-width="0.8"/>`;
  g += `<text x="${lx + 24}" y="${ly + 2.8}" font-family="${SANS}" font-size="8" font-weight="500" fill="#CBD5E1">SC/APC Connector</text>`;

  const petikText = petikCores.length
    ? `${nPetik} Dipetik (Core ${petikCores.join(', ')})`
    : '0 Dipetik';
  g += `<text x="${W - 36}" y="${ly + 2.8}" text-anchor="end" font-family="${SANS}" font-size="8.2" font-weight="500" fill="#CBD5E1">${n} Core Total · ${nLewat} Lewat/Splice · ${esc(
    petikText
  )} · ${nCascaded} Cascaded · ${box.numOutputs} Drop Ports</text>`;

  g += overlayLayer.join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${defs}${g}</svg>`;
  return { svg, zones, width: W, height: H };
}

export function generateClosureSvg(
  items: FtthItems,
  box: OdpBox,
  options: ClosureSvgOptions = {}
): string {
  return generateClosureDiagram(items, box, options).svg;
}
