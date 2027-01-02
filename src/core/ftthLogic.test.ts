import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOX_H,
  ODP_TOP_PAD,
  boxFeeder,
  boxTampil,
  computeSegments,
  dayaODP,
  findDuplicateCoreIds,
  generateClosureDiagram,
  generateClosureSvg,
  generateKml,
  hitungLayout,
  normalizePayload,
  portBebas,
  rantaiTeks,
  relayoutItems,
  totalJoinJarak,
  totalNetworkMeters,
  uraiKoordinat,
  usedParentCoresByOtherBranches,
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
  assert.ok(svg.includes('FROM OLT'));
  assert.ok(svg.includes('UPSTREAM'));
  assert.ok(svg.includes('TO NEXT CLOSURE'));
  assert.ok(svg.includes('DOWNSTREAM'));
  assert.ok(!svg.includes('CUSTOMER DROP'));
  assert.ok(svg.includes('EST. DAYA KELUAR'));
  assert.ok(svg.includes('EST. LOSS TOTAL'));
  assert.ok(svg.includes('Tube 1 (Biru) · 6 Core'));
  assert.ok(svg.includes('Lewat / Splice'));
  assert.ok(svg.includes('DIPETIK (TAP)'));
  assert.ok(svg.includes('SC/APC'));
  assert.ok(svg.includes('Output'));

  const diagram = generateClosureDiagram(demo.items, demo.items.boxes[0]);
  assert.equal(diagram.zones.length, 6);
  const activeDiagram = generateClosureDiagram(demo.items, demo.items.boxes[0], {
    activeCableId: diagram.zones[0].cableId,
  });
  assert.ok(activeDiagram.svg.includes('fill-opacity="0.11"'));

  // Multi-output stress test: 3 outputs from S1 & S2 returning to feeder cores 1, 2, 3
  const multiDemo = createDemoPayload();
  const box = multiDemo.items.boxes[0];
  const tubeCores = multiDemo.items.cables.filter((c) => c.tubeId === multiDemo.items.tubes[0].id);
  multiDemo.items.connectors.push(
    { id: 901, cableId: tubeCores[1].id, boxId: box.id, portType: 'out', portIdx: 1, dir: 'right', tx: box.x + 200, color: tubeCores[1].color },
    { id: 902, cableId: tubeCores[2].id, boxId: box.id, portType: 'out', portIdx: 2, dir: 'right', tx: box.x + 200, color: tubeCores[2].color }
  );
  const multi = generateClosureDiagram(multiDemo.items, box);
  assert.ok(multi.height > diagram.height, `expected expanded height (${multi.height} > ${diagram.height})`);
  const pillYs = [...multi.svg.matchAll(/<rect x="[^"]+" y="([^"]+)" width="[^"]+" height="13" rx="3"/g)].map((m) =>
    Number(m[1])
  );
  assert.equal(pillYs.length, 3, `expected 3 SC/APC pills, got ${pillYs.length}`);
  const sortedYs = [...pillYs].sort((a, b) => a - b);
  for (let i = 1; i < sortedYs.length; i++) {
    assert.ok(
      sortedYs[i] - sortedYs[i - 1] >= 20,
      `SC/APC pills overlap vertically: ${sortedYs[i - 1]} vs ${sortedYs[i]}`
    );
  }
  assert.ok(multi.svg.includes('SC/APC · S1-1'));
  assert.ok(multi.svg.includes('SC/APC · S2-1'));
  assert.ok(multi.svg.includes('SC/APC · S2-2'));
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

test('hitungLayout and relayoutItems keep all visible feeders separated without vertical overlap in Semua mode', () => {
  const demo = createDemoPayload();
  const items = demo.items;

  // Add a 3rd independent root feeder with its own tube, cores, and ODP
  const f3Id = demo.urut.feeder++;
  const t3Id = demo.urut.tube++;
  items.feeders.push({
    id: f3Id,
    nama: 'Feeder Selatan',
    warna: '#0f766e',
    lipat: false,
    sembunyi: false,
    indukId: null,
    joinJarak: 0,
    peta: [],
  });
  items.tubes.push({
    id: t3Id,
    feederId: f3Id,
    nama: 'Tube 1 (Biru)',
    warna: '#0000FF',
    lipat: false,
    sembunyi: false,
  });
  for (let i = 0; i < 4; i++) {
    items.cables.push({
      id: demo.urut.cable++,
      tubeId: t3Id,
      color: '#0000FF',
      coreId: i + 1,
      nama: 'Biru',
    });
  }
  items.boxes.push({
    id: demo.urut.box++,
    x: 0,
    y: 0,
    w: 224,
    h: BOX_H,
    numOutputs: 4,
    feederId: f3Id,
    jarak: 0,
    tahap: [{ r: 4, dari: -1, dariPort: 0 }],
    nama: 'ODP Selatan 1',
    alamat: null,
    koor: null,
  });

  // Add a 4th feeder (folded, no ODP) between tests
  const f4Id = demo.urut.feeder++;
  const t4Id = demo.urut.tube++;
  items.feeders.push({
    id: f4Id,
    nama: 'Feeder Barat',
    warna: '#d35400',
    lipat: true,
    sembunyi: false,
    indukId: null,
    joinJarak: 0,
    peta: [],
  });
  items.tubes.push({
    id: t4Id,
    feederId: f4Id,
    nama: 'Tube 1 (Biru)',
    warna: '#0000FF',
    lipat: false,
    sembunyi: false,
  });
  items.cables.push({
    id: demo.urut.cable++,
    tubeId: t4Id,
    color: '#0000FF',
    coreId: 1,
    nama: 'Biru',
  });

  // Fold Feeder 1 (which still has 3 ODPs!) and keep feederAktif = null ("Semua")
  items.feederAktif = null;
  items.feeders[0].lipat = true;
  relayoutItems(items);
  const L = hitungLayout(items);

  assert.equal(L.pita.length, 4);
  const bands = L.pita.map((p) => {
    const odps = boxFeeder(items, p.feeder.id);
    const top = odps.length ? Math.min(...odps.map((b) => b.y)) - ODP_TOP_PAD : p.atas - 48;
    const bottom = p.bawah + (p.feeder.lipat ? 7 : 4);
    return { name: p.feeder.nama, top, bottom };
  });

  for (let i = 1; i < bands.length; i++) {
    assert.ok(
      bands[i].top > bands[i - 1].bottom,
      `Overlap between ${bands[i - 1].name} (bottom=${bands[i - 1].bottom}) and ${bands[i].name} (top=${bands[i].top})`
    );
  }

  // Also test hiding a feeder hides its ODPs via boxTampil
  items.feeders[0].sembunyi = true;
  const f1Boxes = boxFeeder(items, items.feeders[0].id);
  assert.ok(f1Boxes.length > 0);
  f1Boxes.forEach((b) => {
    assert.equal(boxTampil(items, b), false);
  });
});

test('usedParentCoresByOtherBranches locks parent cores already tapped by sibling branches', () => {
  const payload = createDemoPayload();
  const { items } = payload;
  const parent = items.feeders[0];
  const branch = items.feeders.find((f) => f.indukId === parent.id);
  assert.ok(branch);
  assert.ok(branch.peta.length > 0);

  const usedForNewBranch = usedParentCoresByOtherBranches(items, parent.id);
  branch.peta.forEach((m) => {
    assert.equal(usedForNewBranch.get(m.i), branch.nama);
  });

  // When editing the owning branch itself, its own mappings are not locked out.
  const usedForSelf = usedParentCoresByOtherBranches(items, parent.id, branch.id);
  assert.equal(usedForSelf.size, 0);
});


