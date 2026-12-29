import {
  CORE_COLORS,
  DEFAULT_OPT,
  FEEDER_WARNA,
  FtthItems,
  IdCounters,
  ProjectPayload,
  TUBE_NAMA,
  TUBE_WARNA,
} from '../types/ftth';
import { boxWidthInitial, relayoutItems, segarkanBox } from './ftthLogic';

export const DEMO_PROJECT_ID = 'demo-seputih';
export const DEMO_PROJECT_NAME = 'Jalur Desa Seputih';

export function createEmptyState(): { items: FtthItems; counters: IdCounters } {
  return {
    items: {
      cables: [],
      tubes: [],
      boxes: [],
      connectors: [],
      links: [],
      gaps: [],
      originX: 0,
      baseY: 78,
      baseCableY: 260,
      opt: { ...DEFAULT_OPT },
      olts: [],
      otbs: [],
      feeders: [],
      skalaJarak: 'padat',
      tampilODP: 'lengkap',
      feederAktif: null,
    },
    counters: {
      cable: 0,
      box: 0,
      conn: 0,
      link: 0,
      tube: 0,
      feeder: 0,
      olt: 0,
      otb: 0,
    },
  };
}

export function createDemoPayload(): ProjectPayload {
  const { items, counters } = createEmptyState();

  // Feeder 1 (utama)
  const f1 = {
    id: counters.feeder++,
    nama: 'Feeder Utara',
    warna: FEEDER_WARNA[0],
    lipat: false,
    sembunyi: false,
    indukId: null,
    joinJarak: 0,
    peta: [],
  };
  items.feeders.push(f1);

  const t1 = {
    id: counters.tube++,
    feederId: f1.id,
    nama: `Tube 1 (${TUBE_NAMA[0]})`,
    warna: TUBE_WARNA[0],
    lipat: false,
    sembunyi: false,
  };
  items.tubes.push(t1);

  for (let i = 0; i < 6; i++) {
    items.cables.push({
      id: counters.cable++,
      tubeId: t1.id,
      color: CORE_COLORS[i].hex,
      coreId: i + 1,
      nama: CORE_COLORS[i].nama,
      catatan: i === 0 ? 'Jalur utama PON 1 → ODP-1 s/d ODP-3' : i === 1 ? 'Cadangan / distribusi timur' : null,
    });
  }

  // Feeder 2 (cabang lewat join box di 850 m dari pangkal Feeder Utara)
  const f2 = {
    id: counters.feeder++,
    nama: 'Cabang Timur',
    warna: FEEDER_WARNA[2],
    lipat: false,
    sembunyi: false,
    indukId: f1.id,
    joinJarak: 850,
    peta: [
      { i: 2, a: 6 },
      { i: 3, a: 7 },
      { i: 4, a: 8 },
      { i: 5, a: 9 },
    ],
  };
  items.feeders.push(f2);

  const t2 = {
    id: counters.tube++,
    feederId: f2.id,
    nama: `Tube 1 (${TUBE_NAMA[0]})`,
    warna: TUBE_WARNA[0],
    lipat: false,
    sembunyi: false,
  };
  items.tubes.push(t2);

  for (let i = 0; i < 4; i++) {
    items.cables.push({
      id: counters.cable++,
      tubeId: t2.id,
      color: CORE_COLORS[i].hex,
      coreId: i + 1,
      nama: CORE_COLORS[i].nama,
      catatan: i === 0 ? 'Diteruskan dari Core 3 (Hijau) Feeder Utara via JB' : null,
    });
  }

  // ODP Boxes on Feeder Utara
  const odp1 = {
    id: counters.box++,
    x: 0,
    y: 0,
    w: boxWidthInitial(4, 'ODP Pasar Baru', '1:2›1:4'),
    h: 110,
    numOutputs: 4,
    feederId: f1.id,
    jarak: 450,
    tahap: [
      { r: 2, dari: -1, dariPort: 0 },
      { r: 4, dari: 0, dariPort: 1 },
    ],
    nama: 'ODP Pasar Baru',
    alamat: 'Jl. Raya Seputih No. 12',
    koor: '-4.79821, 105.44812',
  };
  const odp2 = {
    id: counters.box++,
    x: 0,
    y: 0,
    w: boxWidthInitial(8, 'ODP Griya Indah', '1:8'),
    h: 110,
    numOutputs: 8,
    feederId: f1.id,
    jarak: 620,
    tahap: [{ r: 8, dari: -1, dariPort: 0 }],
    nama: 'ODP Griya Indah',
    alamat: 'Perumahan Griya Blok B-4',
    koor: '-4.79564, 105.45295',
  };
  const odp3 = {
    id: counters.box++,
    x: 0,
    y: 0,
    w: boxWidthInitial(8, 'ODP Masjid Agung', '1:2›1:8'),
    h: 110,
    numOutputs: 9,
    feederId: f1.id,
    jarak: 540,
    tahap: [
      { r: 2, dari: -1, dariPort: 0 },
      { r: 8, dari: 0, dariPort: 1 },
    ],
    nama: 'ODP Masjid Agung',
    alamat: 'Dusun II RT 04/02',
    koor: '-4.79218, 105.45733',
  };

  // ODP Box on Cabang Timur
  const odp4 = {
    id: counters.box++,
    x: 0,
    y: 0,
    w: boxWidthInitial(8, 'ODP Balai Desa', '1:8'),
    h: 110,
    numOutputs: 8,
    feederId: f2.id,
    jarak: 380,
    tahap: [{ r: 8, dari: -1, dariPort: 0 }],
    nama: 'ODP Balai Desa',
    alamat: 'Jl. Poros Timur KM 1',
    koor: '-4.80134, 105.46105',
  };

  items.boxes.push(odp1, odp2, odp3, odp4);
  items.boxes.forEach((b) => segarkanBox(items, b));

  // OTB (Optical Termination Box) connecting OLT -> OTB -> Feeder cores
  const otb1 = {
    id: counters.otb++,
    nama: 'OTB Rak Utama',
    kapasitas: 12,
    tipeKonektor: 'SC/APC',
    lokasi: 'Rak POP Utama Seputih Banyak',
    ports: Array.from({ length: 12 }, (_, i) => {
      if (i === 0) {
        return {
          no: 1,
          feederId: f1.id,
          cableId: 0,
          catatan: 'Jalur utama ODP-1 s/d ODP-3',
        };
      }
      if (i === 1) {
        return {
          no: 2,
          feederId: f1.id,
          cableId: 2,
          catatan: 'Backbone ke JB Cabang Timur',
        };
      }
      return { no: i + 1, feederId: null, cableId: null, catatan: '' };
    }),
  };
  items.otbs.push(otb1);

  // OLT Device patched into OTB Rak Utama ports
  items.olts.push({
    id: counters.olt++,
    nama: 'OLT POP Seputih',
    merek: 'HSGQ',
    model: 'E04-GPON',
    lokasi: 'POP Utama Seputih Banyak',
    sfpBawaan: 5,
    ports: [
      {
        no: 1,
        otbId: otb1.id,
        otbPortNo: 1,
        feederId: null,
        cableId: null,
        sfp: 5.5,
        catatan: 'SFP+ Class C+',
      },
      {
        no: 2,
        otbId: otb1.id,
        otbPortNo: 2,
        feederId: null,
        cableId: null,
        sfp: 5.0,
        catatan: 'Backbone Cabang Timur',
      },
      {
        no: 3,
        otbId: null,
        otbPortNo: null,
        feederId: null,
        cableId: null,
        sfp: 5.0,
        catatan: '',
      },
      {
        no: 4,
        otbId: null,
        otbPortNo: null,
        feederId: null,
        cableId: null,
        sfp: 5.0,
        catatan: '',
      },
    ],
  });

  // Splicing connections
  items.connectors.push(
    // Core 1 (Biru) -> ODP-1 IN (from left = OLT)
    { id: counters.conn++, cableId: 0, boxId: odp1.id, portType: 'in', portIdx: 0, dir: 'left', tx: null, color: CORE_COLORS[0].hex },
    // ODP-1 S1-1 (portIdx 0) -> Core 1 (Biru) going right toward ODP-2
    { id: counters.conn++, cableId: 0, boxId: odp1.id, portType: 'out', portIdx: 0, dir: 'right', tx: null, color: CORE_COLORS[0].hex },
    // Core 1 (Biru) -> ODP-2 IN (from left = ODP-1)
    { id: counters.conn++, cableId: 0, boxId: odp2.id, portType: 'in', portIdx: 0, dir: 'left', tx: null, color: CORE_COLORS[0].hex },
    // Core 3 (Hijau) -> Cabang Timur Core 1 (id 6) -> ODP-4 IN
    { id: counters.conn++, cableId: 6, boxId: odp4.id, portType: 'in', portIdx: 0, dir: 'left', tx: null, color: CORE_COLORS[0].hex }
  );

  // Precon jumper link: ODP-2 OUT (portIdx 0) -> ODP-3 IN
  items.links.push({
    id: counters.link++,
    color: '#D9455A',
    nama: 'Precon 100 m',
    catatan: 'Dropcore 2C SC-APC',
    aBoxId: odp2.id,
    aType: 'out',
    aIdx: 0,
    bBoxId: odp3.id,
    bType: 'in',
    bIdx: 0,
    lane: 0,
  });

  relayoutItems(items);

  return {
    format: 4,
    items,
    urut: counters,
    tampilan: { scale: 0.85, offsetX: 36, offsetY: 46 },
  };
}
