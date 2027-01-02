import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const DATA_DIR = path.resolve(
  process.cwd(),
  process.env.FTTH_DATA_DIR?.trim() || path.join('data', 'projects')
);
const DATA_DIR_DISPLAY = process.env.FTTH_DATA_DIR?.trim() || 'data/projects';
const META_FILENAME = '_meta.json';
const SAFE_ID_RE = /^[a-zA-Z0-9_-]{1,80}$/;

interface StoredMeta {
  initialized: boolean;
  activeId: string | null;
}

interface StoredProjectRecord {
  id: string;
  nama: string;
  ringkas: string;
  diubah: string;
  ukuran: number;
  updatedAtMs: number;
  file: string;
  data: Record<string, unknown>;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeId(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!SAFE_ID_RE.test(trimmed)) return null;
  if (trimmed === '_meta') return null;
  return trimmed;
}

function slugifyName(name: string): string {
  const base = (name || 'ftth-project')
    .trim()
    .toLowerCase()
    .replace(/\.json$/i, '')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return base || 'ftth-project';
}

function safeDownloadFilename(name: string): string {
  const base = (name || 'ftth-core')
    .trim()
    .replace(/\.json$/i, '')
    .replace(/[^\w-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);
  return `${base || 'ftth-core'}.json`;
}

function resolveSafeFile(fileName: string): string | null {
  if (!fileName || path.basename(fileName) !== fileName) return null;
  const resolved = path.resolve(DATA_DIR, fileName);
  if (!resolved.startsWith(DATA_DIR + path.sep)) return null;
  return resolved;
}

function nowFormatted(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function atomicWriteJson(targetPath: string, payload: unknown): string {
  ensureDataDir();
  const serialized = JSON.stringify(payload, null, 2);
  const tmpName = `.tmp-${crypto.randomBytes(6).toString('hex')}.json`;
  const tmpPath = resolveSafeFile(tmpName);
  if (!tmpPath) {
    throw new Error('Gagal menyiapkan path file sementara.');
  }
  fs.writeFileSync(tmpPath, serialized, 'utf8');
  fs.renameSync(tmpPath, targetPath);
  return serialized;
}

function readMeta(): StoredMeta {
  ensureDataDir();
  const metaPath = resolveSafeFile(META_FILENAME);
  if (!metaPath || !fs.existsSync(metaPath)) {
    return { initialized: false, activeId: null };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as unknown;
    if (!isPlainObject(parsed)) return { initialized: false, activeId: null };
    return {
      initialized: Boolean(parsed.initialized),
      activeId: sanitizeId(parsed.activeId),
    };
  } catch {
    return { initialized: false, activeId: null };
  }
}

function writeMeta(meta: StoredMeta): void {
  const metaPath = resolveSafeFile(META_FILENAME);
  if (!metaPath) return;
  atomicWriteJson(metaPath, {
    initialized: Boolean(meta.initialized),
    activeId: meta.activeId ? sanitizeId(meta.activeId) : null,
  });
}

function validateProjectPayload(data: unknown): data is Record<string, unknown> {
  if (!isPlainObject(data)) return false;
  const items = data.items;
  if (!isPlainObject(items)) return false;
  const requiredArrays = ['cables', 'tubes', 'boxes', 'connectors', 'links'];
  for (const key of requiredArrays) {
    if (!Array.isArray(items[key])) return false;
  }
  if (data.urut !== undefined && !isPlainObject(data.urut)) return false;
  if (data.tampilan !== undefined && !isPlainObject(data.tampilan)) return false;
  return true;
}

function summarizePayload(data: Record<string, unknown>): string {
  const items = isPlainObject(data.items) ? data.items : {};
  const feeders = Array.isArray(items.feeders) ? items.feeders.length : 0;
  const tubes = Array.isArray(items.tubes) ? items.tubes.length : 0;
  const cables = Array.isArray(items.cables) ? items.cables.length : 0;
  const boxes = Array.isArray(items.boxes) ? items.boxes.length : 0;
  const connectors = Array.isArray(items.connectors) ? items.connectors.length : 0;
  return `${feeders}F · ${tubes}T · ${cables}C · ${boxes}O · ${connectors}S`;
}

function readStoredRecordById(id: string): StoredProjectRecord | null {
  const safeId = sanitizeId(id);
  if (!safeId) return null;
  const fileName = `${safeId}.json`;
  const filePath = resolveSafeFile(fileName);
  if (!filePath || !fs.existsSync(filePath)) return null;
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    if (!isPlainObject(parsed)) return null;
    const stats = fs.statSync(filePath);
    const data = isPlainObject(parsed.data)
      ? parsed.data
      : validateProjectPayload(parsed)
        ? parsed
        : null;
    if (!data || !validateProjectPayload(data)) return null;
    const nama =
      typeof parsed.nama === 'string' && parsed.nama.trim()
        ? parsed.nama.trim().slice(0, 120)
        : safeId;
    const ringkas =
      typeof parsed.ringkas === 'string' && parsed.ringkas.trim()
        ? parsed.ringkas.trim()
        : summarizePayload(data);
    const diubah =
      typeof parsed.diubah === 'string' && parsed.diubah.trim()
        ? parsed.diubah.trim()
        : nowFormatted();
    const updatedAtMs =
      typeof parsed.updatedAtMs === 'number' && Number.isFinite(parsed.updatedAtMs)
        ? parsed.updatedAtMs
        : stats.mtimeMs;
    const ukuran = Buffer.byteLength(JSON.stringify(data), 'utf8');
    return {
      id: safeId,
      nama,
      ringkas,
      diubah,
      ukuran,
      updatedAtMs,
      file: fileName,
      data,
    };
  } catch (err) {
    console.warn(`Gagal membaca file proyek ${fileName}:`, err);
    return null;
  }
}

function toMeta(record: StoredProjectRecord) {
  return {
    id: record.id,
    nama: record.nama,
    ringkas: record.ringkas,
    diubah: record.diubah,
    ukuran: record.ukuran,
    file: record.file,
  };
}

function listStoredRecords(): StoredProjectRecord[] {
  ensureDataDir();
  const entries = fs.readdirSync(DATA_DIR);
  const records: StoredProjectRecord[] = [];
  for (const name of entries) {
    if (!name.endsWith('.json')) continue;
    if (name === META_FILENAME || name.startsWith('.')) continue;
    const id = sanitizeId(name.slice(0, -5));
    if (!id) continue;
    const rec = readStoredRecordById(id);
    if (rec) records.push(rec);
  }
  records.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  return records;
}

function saveRecord(
  id: string,
  namaRaw: string,
  data: Record<string, unknown>,
  markActive = true
): StoredProjectRecord {
  const safeId = sanitizeId(id);
  if (!safeId) {
    throw new Error('ID proyek tidak valid.');
  }
  const nama = namaRaw.trim().slice(0, 120) || 'Proyek Tanpa Nama';
  const fileName = `${safeId}.json`;
  const targetPath = resolveSafeFile(fileName);
  if (!targetPath) {
    throw new Error('Path file proyek tidak valid.');
  }
  const record: StoredProjectRecord = {
    id: safeId,
    nama,
    ringkas: summarizePayload(data),
    diubah: nowFormatted(),
    ukuran: Buffer.byteLength(JSON.stringify(data), 'utf8'),
    updatedAtMs: Date.now(),
    file: fileName,
    data,
  };
  atomicWriteJson(targetPath, record);
  if (markActive) {
    writeMeta({ initialized: true, activeId: safeId });
  } else {
    const meta = readMeta();
    writeMeta({ initialized: true, activeId: meta.activeId });
  }
  return record;
}

function buildUniqueId(name: string): string {
  const slug = slugifyName(name);
  const candidate = slug;
  const existing = resolveSafeFile(`${candidate}.json`);
  if (existing && !fs.existsSync(existing) && sanitizeId(candidate)) {
    return candidate;
  }
  for (let i = 0; i < 6; i++) {
    const suffix = crypto.randomBytes(3).toString('hex');
    const next = `${slug.slice(0, 40)}-${suffix}`;
    const target = resolveSafeFile(`${next}.json`);
    if (target && !fs.existsSync(target) && sanitizeId(next)) {
      return next;
    }
  }
  return `pj-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
}

function sendJsonError(res: Response, status: number, message: string): void {
  res.status(status).json({ error: message });
}

function formatWriteError(err: unknown, fallback: string): string {
  const code = (err as { code?: string } | null)?.code;
  if (code === 'EACCES' || code === 'EPERM' || code === 'EROFS') {
    return `Server tidak memiliki izin menulis ke folder penyimpanan (${DATA_DIR_DISPLAY}).`;
  }
  return fallback;
}

async function startServer(): Promise<void> {
  ensureDataDir();

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '10mb' }));
  app.use((err: { type?: string; status?: number }, _req: Request, res: Response, next: (e?: unknown) => void) => {
    if (err && (err.type === 'entity.parse.failed' || err.status === 400)) {
      sendJsonError(res, 400, 'Format JSON tidak valid.');
      return;
    }
    if (err && err.type === 'entity.too.large') {
      sendJsonError(res, 413, 'Ukuran file JSON melebihi batas 10 MB.');
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, dataDir: DATA_DIR_DISPLAY });
  });

  app.get('/api/projects', (_req: Request, res: Response) => {
    try {
      const meta = readMeta();
      const records = listStoredRecords();
      const activeId =
        meta.activeId && records.some((r) => r.id === meta.activeId)
          ? meta.activeId
          : records[0]?.id ?? null;
      res.json({
        initialized: meta.initialized || records.length > 0,
        activeId,
        dataDir: DATA_DIR_DISPLAY,
        projects: records.map(toMeta),
      });
    } catch (err) {
      console.error('GET /api/projects error:', err);
      sendJsonError(res, 500, 'Gagal memuat daftar file dari server.');
    }
  });

  const handleSetActive = (req: Request, res: Response) => {
    try {
      const rawId = isPlainObject(req.body) ? req.body.id : null;
      if (rawId === null) {
        const meta = readMeta();
        writeMeta({ initialized: meta.initialized, activeId: null });
        res.json({ activeId: null });
        return;
      }
      const id = sanitizeId(rawId);
      if (!id) {
        sendJsonError(res, 400, 'ID proyek tidak valid.');
        return;
      }
      if (!readStoredRecordById(id)) {
        sendJsonError(res, 404, 'File proyek tidak ditemukan di server.');
        return;
      }
      writeMeta({ initialized: true, activeId: id });
      res.json({ activeId: id });
    } catch (err) {
      console.error('setActive error:', err);
      sendJsonError(res, 500, formatWriteError(err, 'Gagal memperbarui proyek aktif.'));
    }
  };
  app.patch('/api/projects/active', handleSetActive);
  app.post('/api/projects/active', handleSetActive);

  app.get('/api/projects/:id', (req: Request, res: Response) => {
    const id = sanitizeId(req.params.id);
    if (!id) {
      sendJsonError(res, 400, 'ID proyek tidak valid.');
      return;
    }
    const record = readStoredRecordById(id);
    if (!record) {
      sendJsonError(res, 404, 'File proyek tidak ditemukan di server.');
      return;
    }
    res.json({
      id: record.id,
      nama: record.nama,
      ringkas: record.ringkas,
      diubah: record.diubah,
      ukuran: record.ukuran,
      file: record.file,
      data: record.data,
    });
  });

  app.get('/api/projects/:id/download', (req: Request, res: Response) => {
    const id = sanitizeId(req.params.id);
    if (!id) {
      sendJsonError(res, 400, 'ID proyek tidak valid.');
      return;
    }
    const record = readStoredRecordById(id);
    if (!record) {
      sendJsonError(res, 404, 'File proyek tidak ditemukan di server.');
      return;
    }
    const filename = safeDownloadFilename(record.nama);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(JSON.stringify(record.data, null, 2));
  });

  app.post('/api/projects', (req: Request, res: Response) => {
    try {
      if (!isPlainObject(req.body)) {
        sendJsonError(res, 400, 'Payload tidak valid.');
        return;
      }
      const nama = typeof req.body.nama === 'string' ? req.body.nama.trim() : '';
      const data = req.body.data;
      if (!nama) {
        sendJsonError(res, 400, 'Nama proyek wajib diisi.');
        return;
      }
      if (!validateProjectPayload(data)) {
        sendJsonError(res, 400, 'Struktur data proyek JSON tidak valid.');
        return;
      }
      const preferredId = sanitizeId(req.body.id);
      const id =
        preferredId && !readStoredRecordById(preferredId)
          ? preferredId
          : buildUniqueId(nama);
      const record = saveRecord(id, nama, data, req.body.setActive !== false);
      res.status(201).json({
        id: record.id,
        nama: record.nama,
        ringkas: record.ringkas,
        diubah: record.diubah,
        ukuran: record.ukuran,
        file: record.file,
        data: record.data,
      });
    } catch (err) {
      console.error('POST /api/projects error:', err);
      sendJsonError(res, 500, formatWriteError(err, 'Gagal menyimpan file baru ke server.'));
    }
  });

  const handleSaveById = (req: Request, res: Response) => {
    try {
      const id = sanitizeId(req.params.id);
      if (!id) {
        sendJsonError(res, 400, 'ID proyek tidak valid.');
        return;
      }
      if (!isPlainObject(req.body)) {
        sendJsonError(res, 400, 'Payload tidak valid.');
        return;
      }
      const nama = typeof req.body.nama === 'string' ? req.body.nama.trim() : '';
      const data = req.body.data;
      if (!nama) {
        sendJsonError(res, 400, 'Nama proyek wajib diisi.');
        return;
      }
      if (!validateProjectPayload(data)) {
        sendJsonError(res, 400, 'Struktur data proyek JSON tidak valid.');
        return;
      }
      const record = saveRecord(id, nama, data, req.body.setActive !== false);
      res.json({
        id: record.id,
        nama: record.nama,
        ringkas: record.ringkas,
        diubah: record.diubah,
        ukuran: record.ukuran,
        file: record.file,
        data: record.data,
      });
    } catch (err) {
      console.error('saveById error:', err);
      sendJsonError(res, 500, formatWriteError(err, 'Gagal memperbarui file proyek di server.'));
    }
  };
  app.put('/api/projects/:id', handleSaveById);
  app.post('/api/projects/:id/save', handleSaveById);

  const handleDeleteById = (req: Request, res: Response) => {
    try {
      const id = sanitizeId(req.params.id);
      if (!id) {
        sendJsonError(res, 400, 'ID proyek tidak valid.');
        return;
      }
      const targetPath = resolveSafeFile(`${id}.json`);
      if (!targetPath || !fs.existsSync(targetPath)) {
        sendJsonError(res, 404, 'File proyek tidak ditemukan di server.');
        return;
      }
      fs.unlinkSync(targetPath);
      const records = listStoredRecords();
      const meta = readMeta();
      const nextActiveId =
        meta.activeId === id ? (records[0]?.id ?? null) : meta.activeId;
      writeMeta({ initialized: true, activeId: nextActiveId });
      res.json({
        deletedId: id,
        activeId: nextActiveId,
        projects: records.map(toMeta),
      });
    } catch (err) {
      console.error('deleteById error:', err);
      sendJsonError(res, 500, formatWriteError(err, 'Gagal menghapus file proyek dari server.'));
    }
  };
  app.delete('/api/projects/:id', handleDeleteById);
  app.post('/api/projects/:id/delete', handleDeleteById);

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.use((req: Request, res: Response) => {
        if (req.path.startsWith('/api/')) {
          sendJsonError(res, 404, 'Endpoint tidak ditemukan.');
          return;
        }
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, HOST, () => {
    console.log(`FTTH Core server aktif di http://${HOST}:${PORT} (data: ${DATA_DIR})`);
  });
}

startServer().catch((err) => {
  console.error('Server gagal dijalankan:', err);
  process.exit(1);
});
