import { ProjectPayload, SavedProject, SavedProjectMeta } from '../types/ftth';
import { ringkasDataText } from './ftthLogic';
import { createDemoPayload, DEMO_PROJECT_ID, DEMO_PROJECT_NAME } from './seedData';

export interface JsonFileHandle {
  name?: string;
  getFile: () => Promise<File>;
  createWritable: () => Promise<{
    write: (data: string) => Promise<void>;
    close: () => Promise<void>;
  }>;
}

interface PickerWindow extends Window {
  showSaveFilePicker?: (options?: {
    suggestedName?: string;
    types?: { description: string; accept: Record<string, string[]> }[];
  }) => Promise<JsonFileHandle>;
  showOpenFilePicker?: (options?: {
    multiple?: boolean;
    types?: { description: string; accept: Record<string, string[]> }[];
  }) => Promise<JsonFileHandle[]>;
}

// In-memory project list for the active browser session only (zero localStorage usage).
let memoryProjects: SavedProject[] = [];
let memoryActiveId: string | null = null;

function nowFormatted(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function sanitizeJsonFilename(name: string): string {
  const base = (name || 'ftth-core')
    .trim()
    .replace(/\.json$/i, '')
    .replace(/[^\w-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return `${base || 'ftth-core'}.json`;
}

export function createDemoSavedProject(): SavedProject {
  const demo = createDemoPayload();
  const serialized = JSON.stringify(demo);
  return {
    id: DEMO_PROJECT_ID,
    nama: DEMO_PROJECT_NAME,
    ringkas: ringkasDataText(demo.items),
    diubah: nowFormatted(),
    ukuran: serialized.length,
    data: demo,
  };
}

export function loadProjects(): SavedProject[] {
  return memoryProjects.slice();
}

export function loadActiveProjectId(): string | null {
  return memoryActiveId;
}

export function setActiveProjectId(id: string | null): void {
  memoryActiveId = id;
}

export function ensureInitialProject(): SavedProject {
  if (memoryProjects.length > 0) {
    const match = memoryProjects.find((p) => p.id === memoryActiveId);
    return match || memoryProjects[0];
  }
  const project = createDemoSavedProject();
  memoryProjects = [project];
  memoryActiveId = project.id;
  return project;
}

export function upsertProject(
  id: string | null,
  nama: string,
  payload: ProjectPayload
): SavedProject {
  const serialized = JSON.stringify(payload);
  const nextId = id || `pj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const entry: SavedProject = {
    id: nextId,
    nama: nama.trim() || 'Proyek Tanpa Nama',
    ringkas: ringkasDataText(payload.items),
    diubah: nowFormatted(),
    ukuran: serialized.length,
    data: payload,
  };
  const idx = memoryProjects.findIndex((p) => p.id === nextId);
  if (idx >= 0) {
    memoryProjects = memoryProjects.map((p, i) => (i === idx ? entry : p));
  } else {
    memoryProjects = [entry, ...memoryProjects];
  }
  memoryActiveId = entry.id;
  return entry;
}

export function deleteProjectById(id: string): SavedProject[] {
  memoryProjects = memoryProjects.filter((p) => p.id !== id);
  if (memoryActiveId === id) {
    memoryActiveId = memoryProjects[0]?.id || null;
  }
  return memoryProjects.slice();
}

export function triggerDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function saveJsonFile(
  filename: string,
  content: string,
  existingHandle: JsonFileHandle | null
): Promise<{
  mode: 'file' | 'download' | 'cancelled';
  handle: JsonFileHandle | null;
  savedName: string;
}> {
  const safeName = sanitizeJsonFilename(filename);

  // 1. Overwrite already-linked .json file directly when available.
  if (existingHandle) {
    try {
      const writable = await existingHandle.createWritable();
      await writable.write(content);
      await writable.close();
      return {
        mode: 'file',
        handle: existingHandle,
        savedName: (existingHandle.name || safeName).replace(/\.json$/i, ''),
      };
    } catch {
      // Fall through to picker or download if permission expired.
    }
  }

  // 2. Use native Save File Picker outside iframes when browser supports it.
  const win = typeof window !== 'undefined' ? (window as PickerWindow) : null;
  const isTopFrame = typeof window !== 'undefined' && window.self === window.top;
  if (win && isTopFrame && typeof win.showSaveFilePicker === 'function') {
    try {
      const handle = await win.showSaveFilePicker({
        suggestedName: safeName,
        types: [
          {
            description: 'File Proyek FTTH Core (JSON)',
            accept: { 'application/json': ['.json'] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(content);
      await writable.close();
      return {
        mode: 'file',
        handle,
        savedName: (handle.name || safeName).replace(/\.json$/i, ''),
      };
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') {
        return { mode: 'cancelled', handle: existingHandle, savedName: safeName.replace(/\.json$/i, '') };
      }
      // Fall back to regular browser download if picker is blocked or unavailable.
    }
  }

  // 3. Universal browser download fallback.
  triggerDownload(safeName, content, 'application/json');
  return {
    mode: 'download',
    handle: null,
    savedName: safeName.replace(/\.json$/i, ''),
  };
}

export async function openJsonFileWithHandle(): Promise<{
  status: 'opened' | 'cancelled' | 'unsupported';
  content?: string;
  filename?: string;
  handle?: JsonFileHandle;
}> {
  const win = typeof window !== 'undefined' ? (window as PickerWindow) : null;
  const isTopFrame = typeof window !== 'undefined' && window.self === window.top;
  if (!win || !isTopFrame || typeof win.showOpenFilePicker !== 'function') {
    return { status: 'unsupported' };
  }
  try {
    const [handle] = await win.showOpenFilePicker({
      multiple: false,
      types: [
        {
          description: 'File Proyek FTTH Core (JSON)',
          accept: { 'application/json': ['.json'] },
        },
      ],
    });
    const file = await handle.getFile();
    const content = await file.text();
    return {
      status: 'opened',
      content,
      filename: file.name,
      handle,
    };
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') {
      return { status: 'cancelled' };
    }
    return { status: 'unsupported' };
  }
}

/* ==================== SERVER JSON STORAGE API ==================== */

export interface ServerProjectsResponse {
  initialized: boolean;
  activeId: string | null;
  dataDir: string;
  projects: SavedProjectMeta[];
}

async function readApiError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { error?: string };
    if (body && typeof body.error === 'string' && body.error.trim()) {
      return body.error;
    }
  } catch {
    // ignore parse error
  }
  if (res.status === 405) {
    return 'Server tidak mengizinkan metode penyimpanan (405). Pastikan backend Node (npm start) aktif.';
  }
  return `Server merespons dengan status ${res.status}.`;
}

export async function fetchServerProjects(): Promise<ServerProjectsResponse> {
  const res = await fetch('/api/projects', { cache: 'no-store' });
  if (!res.ok) throw new Error(await readApiError(res));
  return (await res.json()) as ServerProjectsResponse;
}

export async function fetchServerProject(id: string): Promise<SavedProject> {
  const res = await fetch(`/api/projects/${encodeURIComponent(id)}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(await readApiError(res));
  return (await res.json()) as SavedProject;
}

export async function saveServerProject(
  id: string | null,
  nama: string,
  payload: ProjectPayload,
  options?: { setActive?: boolean }
): Promise<SavedProject> {
  const body = JSON.stringify({
    id: id || undefined,
    nama: nama.trim() || 'Proyek Tanpa Nama',
    data: payload,
    setActive: options?.setActive !== false,
  });
  const url = id ? `/api/projects/${encodeURIComponent(id)}/save` : '/api/projects';
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  });
  if (!res.ok) throw new Error(await readApiError(res));
  return (await res.json()) as SavedProject;
}

export async function deleteServerProject(
  id: string
): Promise<{ deletedId: string; activeId: string | null; projects: SavedProjectMeta[] }> {
  const res = await fetch(`/api/projects/${encodeURIComponent(id)}/delete`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error(await readApiError(res));
  return (await res.json()) as {
    deletedId: string;
    activeId: string | null;
    projects: SavedProjectMeta[];
  };
}

export async function setServerActiveProject(id: string | null): Promise<void> {
  const res = await fetch('/api/projects/active', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id }),
  });
  if (!res.ok) throw new Error(await readApiError(res));
}

