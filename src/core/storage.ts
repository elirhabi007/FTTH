import { ProjectPayload, SavedProject } from '../types/ftth';
import { ringkasDataText } from './ftthLogic';
import { createDemoPayload, DEMO_PROJECT_ID, DEMO_PROJECT_NAME } from './seedData';

const STORAGE_KEY = 'ftth_core_projects_v1';
const ACTIVE_KEY = 'ftth_core_active_id_v1';

function nowFormatted(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function loadProjects(): SavedProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedProject[]) : [];
  } catch {
    return [];
  }
}

export function saveProjectsList(list: SavedProject[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // quota or disabled storage
  }
}

export function loadActiveProjectId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_KEY);
  } catch {
    return null;
  }
}

export function setActiveProjectId(id: string | null): void {
  try {
    if (id) localStorage.setItem(ACTIVE_KEY, id);
    else localStorage.removeItem(ACTIVE_KEY);
  } catch {
    // ignore
  }
}

export function ensureInitialProject(): SavedProject {
  const existing = loadProjects();
  if (existing.length > 0) {
    const activeId = loadActiveProjectId();
    const match = existing.find((p) => p.id === activeId);
    return match || existing[0];
  }
  const demo = createDemoPayload();
  const serialized = JSON.stringify(demo);
  const project: SavedProject = {
    id: DEMO_PROJECT_ID,
    nama: DEMO_PROJECT_NAME,
    ringkas: ringkasDataText(demo.items),
    diubah: nowFormatted(),
    ukuran: serialized.length,
    data: demo,
  };
  saveProjectsList([project]);
  setActiveProjectId(project.id);
  return project;
}

export function upsertProject(
  id: string | null,
  nama: string,
  payload: ProjectPayload
): SavedProject {
  const list = loadProjects();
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
  const idx = list.findIndex((p) => p.id === nextId);
  if (idx >= 0) list[idx] = entry;
  else list.unshift(entry);
  saveProjectsList(list);
  setActiveProjectId(entry.id);
  return entry;
}

export function deleteProjectById(id: string): SavedProject[] {
  const next = loadProjects().filter((p) => p.id !== id);
  saveProjectsList(next);
  if (loadActiveProjectId() === id) {
    setActiveProjectId(next[0]?.id || null);
  }
  return next;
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
