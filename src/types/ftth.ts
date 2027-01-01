export interface CoreColorDef {
  id: number;
  hex: string;
  nama: string;
}

export const CORE_COLORS: CoreColorDef[] = [
  { id: 1, hex: '#0000FF', nama: 'Biru' },
  { id: 2, hex: '#FF8C00', nama: 'Orange' },
  { id: 3, hex: '#008000', nama: 'Hijau' },
  { id: 4, hex: '#8B4513', nama: 'Coklat' },
  { id: 5, hex: '#808080', nama: 'Abu-abu' },
  { id: 6, hex: '#c9c9c9', nama: 'Putih' },
  { id: 7, hex: '#e60000', nama: 'Merah' },
  { id: 8, hex: '#111111', nama: 'Hitam' },
  { id: 9, hex: '#e6c700', nama: 'Kuning' },
  { id: 10, hex: '#8e44ad', nama: 'Ungu' },
  { id: 11, hex: '#ff69b4', nama: 'Pink' },
  { id: 12, hex: '#16a085', nama: 'Aqua' },
];

export const TUBE_WARNA = ['#0000FF', '#FF8C00', '#008000', '#8B4513', '#808080', '#c9c9c9'];
export const TUBE_NAMA = ['Biru', 'Orange', 'Hijau', 'Coklat', 'Abu-abu', 'Putih'];
export const FEEDER_WARNA = ['#e8000d', '#8e44ad', '#0f766e', '#d35400', '#2c3e50', '#c2185b'];
export const RASIO_PILIHAN = [2, 4, 8, 16, 32] as const;

export const JUMPER_COLORS = [
  { value: '#D9455A', label: 'Merah' },
  { value: '#111111', label: 'Hitam' },
  { value: '#8B5CF6', label: 'Ungu' },
  { value: '#E6C700', label: 'Kuning' },
  { value: '#12A594', label: 'Aqua' },
];

export interface RatioColor {
  isi: string;
  tepi: string;
  nama: string;
}

export const WARNA_RASIO: Record<number, RatioColor> = {
  2: { isi: '#1FA37A', tepi: '#0E6B4E', nama: 'Hijau' },
  4: { isi: '#2F6BE0', tepi: '#1B4693', nama: 'Biru' },
  8: { isi: '#E8862B', tepi: '#9C5511', nama: 'Orange' },
  16: { isi: '#8B5CF6', tepi: '#5B32C0', nama: 'Ungu' },
  32: { isi: '#D9455A', tepi: '#8F202F', nama: 'Merah' },
};

export const WARNA_LAIN: RatioColor = { isi: '#7E93AB', tepi: '#4A5B6F', nama: 'Abu' };

export const RUGI_SPLITTER: Record<number, number> = {
  2: 3.6,
  4: 7.2,
  8: 10.5,
  16: 13.8,
  32: 17.1,
};

export const OLT_MEREK: Record<string, { nama: string; port: number[]; sfp: number }> = {
  HSGQ: { nama: 'HSGQ', port: [1, 2, 4, 8, 16], sfp: 5 },
  VSOL: { nama: 'V-SOL', port: [1, 2, 4, 8, 16], sfp: 5 },
  ZTE: { nama: 'ZTE', port: [4, 8, 16], sfp: 5 },
  HUAWEI: { nama: 'Huawei', port: [8, 16], sfp: 5 },
  LAIN: { nama: 'Lainnya', port: [1, 2, 4, 8, 16], sfp: 5 },
};

export const OTB_KAPASITAS = [4, 6, 8, 12, 24, 48] as const;
export const OTB_KONEKTOR = ['SC/APC', 'SC/UPC', 'LC/APC', 'FC/UPC'] as const;

export const MAP_LAYERS: Record<
  MapLayerId,
  { nama: string; maksZ: number; url: string; lapis2?: string; kredit: string }
> = {
  hibrida: {
    nama: 'Satelit + jalan',
    maksZ: 17,
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    lapis2:
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
    kredit: 'Citra © Esri · Nama tempat © Esri',
  },
  satelit: {
    nama: 'Satelit',
    maksZ: 17,
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    kredit: 'Citra © Esri, Maxar, Earthstar Geographics',
  },
  jalan: {
    nama: 'Peta jalan',
    maksZ: 19,
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    kredit: '© OpenStreetMap',
  },
};

export type AppView = 'ringkasan' | 'desain' | 'peta' | 'olt' | 'otb';
export type ToolMode = 'select' | 'cable' | 'box' | 'connect';
export type DistanceScale = 'padat' | 'nyata' | 'seragam';
export type BoxDisplay = 'lengkap' | 'ringkas';
export type MapLayerId = 'hibrida' | 'satelit' | 'jalan';

export interface JoinMapping {
  i: number;
  a: number;
}

export interface Feeder {
  id: number;
  nama: string;
  warna: string;
  lipat: boolean;
  sembunyi: boolean;
  indukId: number | null;
  joinJarak: number;
  peta: JoinMapping[];
}

export interface Tube {
  id: number;
  feederId: number;
  nama: string;
  warna: string;
  lipat: boolean;
  sembunyi: boolean;
}

export interface CableCore {
  id: number;
  tubeId: number;
  color: string;
  coreId: number;
  nama: string;
  catatan?: string | null;
}

export interface SplitterStage {
  r: number;
  dari: number; // -1 = from IN port, >=0 = from stage index
  dariPort: number;
  ringkas?: boolean;
}

export interface OdpBox {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  numOutputs: number;
  feederId: number | null;
  jarak: number;
  tahap: SplitterStage[];
  nama: string | null;
  alamat: string | null;
  koor: string | null;
}

export interface SpliceConnector {
  id: number;
  cableId: number;
  boxId: number;
  portType: 'in' | 'out';
  portIdx: number;
  dir: 'left' | 'right';
  tx: number | null;
  color: string;
}

export interface JumperLink {
  id: number;
  color: string;
  nama: string | null;
  catatan: string | null;
  aBoxId: number;
  aType: 'in' | 'out';
  aIdx: number;
  bBoxId: number;
  bType: 'in' | 'out';
  bIdx: number;
  lane: number;
}

export interface OpticalConfig {
  serat: number;
  splice: number;
  konektor: number;
  konOlt: number;
  jarakOlt: number;
  cadangan: number;
  batasBaik: number;
  batasKritis: number;
}

export const DEFAULT_OPT: OpticalConfig = {
  serat: 0.35,
  splice: 0.1,
  konektor: 0.5,
  konOlt: 2,
  jarakOlt: 0,
  cadangan: 0,
  batasBaik: -22,
  batasKritis: -27,
};

export interface OltPort {
  no: number;
  otbId?: number | null;
  otbPortNo?: number | null;
  feederId: number | null;
  cableId: number | null;
  sfp: number;
  catatan: string;
}

export interface OltDevice {
  id: number;
  nama: string;
  merek: string;
  model: string;
  lokasi: string;
  sfpBawaan: number;
  ports: OltPort[];
}

export interface OtbPort {
  no: number;
  feederId: number | null;
  cableId: number | null;
  catatan: string;
}

export interface OtbDevice {
  id: number;
  nama: string;
  kapasitas: number;
  tipeKonektor: string;
  lokasi: string;
  ports: OtbPort[];
}

export interface IdCounters {
  cable: number;
  box: number;
  conn: number;
  link: number;
  tube: number;
  feeder: number;
  olt: number;
  otb: number;
}

export interface ViewState {
  scale: number;
  offsetX: number;
  offsetY: number;
}

export interface FtthItems {
  cables: CableCore[];
  tubes: Tube[];
  boxes: OdpBox[];
  connectors: SpliceConnector[];
  links: JumperLink[];
  gaps: number[];
  originX: number;
  baseY: number;
  baseCableY: number;
  opt: OpticalConfig;
  olts: OltDevice[];
  otbs: OtbDevice[];
  feeders: Feeder[];
  skalaJarak: DistanceScale;
  tampilODP: BoxDisplay;
  feederAktif: number | null;
}

export interface ProjectPayload {
  format: number;
  items: FtthItems;
  urut: IdCounters;
  tampilan: ViewState;
}

export interface SavedProjectMeta {
  id: string;
  nama: string;
  ringkas: string;
  diubah: string;
  ukuran: number;
  file?: string;
}

export interface SavedProject extends SavedProjectMeta {
  data: ProjectPayload;
}

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'ok' | 'warn' | 'err';
}
