import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeSegments,
  dayaODP,
  findDuplicateCoreIds,
  generateClosureSvg,
  generateKml,
  normalizePayload,
  portBebas,
  rantaiTeks,
  totalJoinJarak,
  totalNetworkMeters,
  uraiKoordinat,
} from './ftthLogic';
import { createDemoPayload, createEmptyState } from './seedData';

test('uraiKoordinat parses plain pairs and Google Maps URLs, rejects short links', () => {
  assert.deepEqual(uraiKoordinat('-6.98582, 107.63471'), {
    ok: true,
    nilai: '-6.98582, 107.63471',
  });
  assert.deepEqual(
    uraiKoordinat('https://www.google.com/maps/place/Test/@-4.79821,105.44812,17z'),
    { ok: true, nilai: '-4.79821, 105.44812' }
  );
  assert.deepEqual(
    uraiKoordinat('https://www.google.com/maps?q=-4.795,105.452'),
    { ok: true, nilai: '-4.795, 105.452' }
  );
  assert.deepEqual(
    uraiKoordinat('https://www.google.com/maps/place/X/data=!3d-6.2!4d106.8'),
    { ok: true, nilai: '-6.2, 106.8' }
  );
  assert.equal(uraiKoordinat('https://maps.app.goo.gl/abc123').ok, false);
  assert.equal(uraiKoordinat('bukan koordinat').ok, false);
  assert.deepEqual(uraiKoordinat(''), { ok: true, nilai: null });
});

test('portBebas & rantaiTeks compute cascaded splitter ports accurately', () => {
  const demo = createDemoPayload();
  const odp1 = demo.items.boxes[0]; // 1:2 -> 1:4 on port 1
  assert.equal(rantaiTeks(odp1), '1:2›1:4');
  // Stage 0 has 1 free port (S1-1), stage 1 has 4 free ports (S2-1..4) => 5 total
  assert.equal(portBebas(odp1).length, 5);
  assert.deepEqual(
    portBebas(odp1).map((p) => p.label),
    ['S1-1', 'S2-1', 'S2-2', 'S2-3', 'S2-4']
  );
});

test('dayaODP computes valid power budgets across direct, cascaded, jumper, and join-box paths', () => {
  const demo = createDemoPayload();
  const [odp1, odp2, odp3, odp4] = demo.items.boxes;

  const p1 = dayaODP(demo.items, odp1);
  assert.equal(p1.ok, true);
  assert.ok(p1.dayaMasuk < 5.5 && p1.dayaMasuk > 0, `unexpected odp1 input: ${p1.dayaMasuk}`);
  // Stage 2 ports receive less power than Stage 1 port
  assert.ok(p1.dayaMin < p1.dayaMaks);

  const p2 = dayaODP(demo.items, odp2);
  assert.equal(p2.ok, true);
  assert.ok(p2.dayaMasuk < p1.dayaMasuk);

  const p3 = dayaODP(demo.items, odp3);
  assert.equal(p3.ok, true);
  assert.ok(p3.dayaMasuk < p2.dayaMasuk);

  // ODP-4 is on branch feeder mapped through join box to Core 3 (PON 2 = 5.0 dBm)
  const p4 = dayaODP(demo.items, odp4);
  assert.equal(p4.ok, true);
  assert.equal(totalJoinJarak(demo.items, odp4.feederId), 850);
  assert.ok(p4.jarak > 850);
});

test('dayaODP reports missing OLT when no port is assigned', () => {
  const demo = createDemoPayload();
  demo.items.olts = [];
  const p1 = dayaODP(demo.items, demo.items.boxes[0]);
  assert.equal(p1.ok, false);
  assert.match(p1.alasan || '', /OLT/);
});

test('totalNetworkMeters sums box.jarak and joinJarak instead of deprecated gaps', () => {
  const demo = createDemoPayload();
  assert.equal(demo.items.gaps.length, 0);
  // 450 + 620 + 540 + 380 + 850 = 2840
  assert.equal(totalNetworkMeters(demo.items), 2840);
});

test('computeSegments cuts dead spans between opposing splices', () => {
  const { items } = createEmptyState();
  items.cables.push({ id: 1, tubeId: 0, color: '#0000FF', coreId: 1, nama: 'Biru' });
  items.boxes.push(
    {
      id: 1,
      x: 100,
      y: 100,
      w: 224,
      h: 110,
      numOutputs: 4,
      feederId: 0,
      jarak: 0,
      tahap: [{ r: 4, dari: -1, dariPort: 0 }],
      nama: 'A',
      alamat: null,
      koor: null,
    },
    {
      id: 2,
      x: 500,
      y: 100,
      w: 224,
      h: 110,
      numOutputs: 4,
      feederId: 0,
      jarak: 400,
      tahap: [{ r: 4, dari: -1, dariPort: 0 }],
      nama: 'B',
      alamat: null,
      koor: null,
    }
  );
  // Left splice points left, right splice points right -> middle span is dead
  items.connectors.push(
    { id: 1, cableId: 1, boxId: 1, portType: 'in', portIdx: 0, dir: 'left', tx: 140, color: '#0000FF' },
    { id: 2, cableId: 1, boxId: 2, portType: 'out', portIdx: 0, dir: 'right', tx: 600, color: '#0000FF' }
  );
  const segs = computeSegments(items, items.cables[0], items.connectors);
  assert.equal(segs.length, 2);
  assert.equal(segs[0].x2, 140);
  assert.equal(segs[1].x1, 600);
});

test('findDuplicateCoreIds detects unused duplicate cores and skips used ones', () => {
  const demo = createDemoPayload();
  assert.deepEqual(findDuplicateCoreIds(demo.items), []);
  demo.items.cables.push({
    id: 999,
    tubeId: demo.items.tubes[0].id,
    color: '#0000FF',
    coreId: 1,
    nama: 'Biru',
  });
  assert.deepEqual(findDuplicateCoreIds(demo.items), [999]);
});

test('generateKml and generateClosureSvg output valid markup', () => {
  const demo = createDemoPayload();
  const kml = generateKml(demo.items, 'Tes');
  assert.ok(kml.includes('<kml'));
  assert.ok(kml.includes('ODP Pasar Baru'));

  const svg = generateClosureSvg(demo.items, demo.items.boxes[0]);
  assert.ok(svg.startsWith('<svg'));
  assert.ok(svg.includes('1:2'));
  assert.ok(svg.includes('1:4'));
});

test('normalizePayload migrates legacy gaps array cleanly without crashing on missing olts', () => {
  const legacy = {
    items: {
      cables: [{ id: 1, tubeId: 1, color: '#0000FF', coreId: 1, nama: 'Biru' }],
      tubes: [{ id: 1, nama: 'Tube 1', warna: '#0000FF', lipat: false, sembunyi: false }],
      boxes: [
        { id: 1, x: 0, y: 0, w: 224, h: 110, numOutputs: 4, tahap: [{ r: 4, dari: -1, dariPort: 0 }], nama: 'ODP-A' },
        { id: 2, x: 0, y: 0, w: 224, h: 110, numOutputs: 4, tahap: [{ r: 4, dari: -1, dariPort: 0 }], nama: 'ODP-B' },
      ],
      connectors: [],
      links: [],
      gaps: [500],
      originX: 0,
      baseY: 78,
      baseCableY: 260,
    },
  };
  const norm = normalizePayload(legacy);
  assert.equal(norm.items.feeders.length, 1);
  assert.equal(norm.items.boxes[1].jarak, 500);
  assert.equal(norm.counters.olt, 0);
  assert.equal(norm.counters.otb, 0);
  assert.deepEqual(norm.items.otbs, []);
});

test('dayaODP traces OLT -> OTB -> Feeder -> ODP and keeps legacy direct fallback', () => {
  const demo = createDemoPayload();
  const [odp1, , , odp4] = demo.items.boxes;

  const p1 = dayaODP(demo.items, odp1);
  assert.equal(p1.ok, true);
  assert.match(p1.rinci[0].label, /OTB Rak Utama P1/);

  const p4 = dayaODP(demo.items, odp4);
  assert.equal(p4.ok, true);
  assert.match(p4.rinci[0].label, /OTB Rak Utama P2/);
  assert.match(p4.rinci[0].label, /JB Cabang Timur/);

  // Legacy direct OLT->Feeder assignment without OTB still works
  demo.items.otbs = [];
  demo.items.olts[0].ports[0] = {
    no: 1,
    otbId: null,
    otbPortNo: null,
    feederId: demo.items.feeders[0].id,
    cableId: 0,
    sfp: 5.5,
    catatan: 'Direct legacy',
  };
  const legacyPower = dayaODP(demo.items, odp1);
  assert.equal(legacyPower.ok, true);
  assert.doesNotMatch(legacyPower.rinci[0].label, /OTB/);
  assert.match(legacyPower.rinci[0].label, /Direct legacy/);
});
