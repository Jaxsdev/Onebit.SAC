import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { categories, examples, type Project } from './content';

let database: DatabaseSync | undefined;
function db() {
  if (database) return database;
  const dir = resolve(process.env.ONEBIT_DATA_DIR || '.data');
  mkdirSync(dir, { recursive: true });
  const opened = new DatabaseSync(resolve(dir, 'onebit.sqlite'));
  opened.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL,
      category TEXT NOT NULL, summary TEXT NOT NULL, challenge TEXT NOT NULL,
      solution TEXT NOT NULL, outcome TEXT NOT NULL, technologies TEXT NOT NULL,
      image BLOB, image_type TEXT, image_alt TEXT NOT NULL,
      state TEXT NOT NULL CHECK(state IN ('draft', 'published')),
      updated TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL,
      company TEXT NOT NULL, service TEXT NOT NULL, message TEXT NOT NULL,
      created TEXT NOT NULL
    );
  `);
  database = opened;
  return opened;
}

export function storageAvailable() {
  db().prepare('SELECT 1').get();
}

const projectColumns = 'id, slug, title, category, summary, challenge, solution, outcome, technologies, image_alt imageAlt, state, updated, image IS NOT NULL hasImage';
type ProjectRow = Project & { hasImage: number };
function toProject(row: ProjectRow): Project {
  const { hasImage, ...project } = row;
  return { ...project, ...(hasImage ? { imageUrl: `/media/${row.slug}?v=${encodeURIComponent(row.updated || '')}` } : {}) };
}

export function publicProjects(): Project[] {
  const rows = db().prepare(`SELECT ${projectColumns} FROM projects WHERE state = 'published' ORDER BY updated DESC, id DESC`).all() as unknown as ProjectRow[];
  return [...rows.map(toProject), ...examples];
}

export function adminProjects(): Project[] {
  const rows = db().prepare(`SELECT ${projectColumns} FROM projects ORDER BY updated DESC, id DESC`).all() as unknown as ProjectRow[];
  return rows.map(toProject);
}

export function publicProject(slug: string): Project | undefined {
  const row = db().prepare(`SELECT ${projectColumns} FROM projects WHERE slug=? AND state='published'`).get(slug) as unknown as ProjectRow | undefined;
  return row ? toProject(row) : examples.find((project) => project.slug === slug);
}

export function adminProject(id: number): Project | undefined {
  const row = db().prepare(`SELECT ${projectColumns} FROM projects WHERE id=?`).get(id) as unknown as ProjectRow | undefined;
  return row && toProject(row);
}

export function projectImage(slug: string, privateAccess: boolean) {
  return db().prepare("SELECT image, image_type AS type, state FROM projects WHERE slug=? AND image IS NOT NULL AND (state='published' OR ?=1)")
    .get(slug, privateAccess ? 1 : 0) as { image: Uint8Array; type: string; state: 'draft' | 'published' } | undefined;
}

type TextRule = { min?: number; max: number; label: string };
export function textField(form: FormData, key: string, rule: TextRule) {
  const raw = form.get(key);
  const value = typeof raw === 'string' ? raw.trim() : '';
  if (value.length < (rule.min || 0) || value.length > rule.max) throw new Error(`Revisa el campo «${rule.label}».`);
  return value;
}

function imageType(bytes: Uint8Array) {
  if (bytes.length > 24 && [137,80,78,71,13,10,26,10].every((v,i) => bytes[i] === v)) return 'image/png';
  if (bytes.length > 4 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg';
  if (bytes.length > 16 && Buffer.from(bytes.subarray(0, 4)).toString() === 'RIFF' &&
      Buffer.from(bytes.subarray(8, 12)).toString() === 'WEBP') return 'image/webp';
  return null;
}

function slugFor(title: string) {
  const base = title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 75).replace(/-$/, '') || 'proyecto';
  let slug = base;
  let suffix = 2;
  const used = db().prepare('SELECT 1 FROM projects WHERE slug=?');
  while (used.get(slug) || examples.some((item) => item.slug === slug)) slug = `${base}-${suffix++}`;
  return slug;
}

export async function saveProject(form: FormData, id?: number) {
  const previous = id ? adminProject(id) : undefined;
  if (id && !previous) throw new Error('El proyecto no existe.');
  const title = textField(form, 'title', { min: 3, max: 90, label: 'Título' });
  const category = textField(form, 'category', { min: 1, max: 80, label: 'Categoría' });
  if (!categories.some((item) => item === category)) throw new Error('Selecciona una categoría.');
  const summary = textField(form, 'summary', { min: 12, max: 240, label: 'Resumen' });
  const challenge = textField(form, 'challenge', { min: 15, max: 3500, label: 'Reto' });
  const solution = textField(form, 'solution', { min: 15, max: 5000, label: 'Solución' });
  const outcome = textField(form, 'outcome', { max: 3500, label: 'Resultado' });
  const technologies = textField(form, 'technologies', { max: 160, label: 'Tecnologías' });
  const imageAlt = textField(form, 'imageAlt', { max: 180, label: 'Texto alternativo' });
  const state = form.get('intent') === 'publish' ? 'published' : 'draft';
  const upload = form.get('cover');
  const removeImage = form.get('removeImage') === '1';
  let cover: Uint8Array | null = null;
  let type: string | null = null;
  if (upload instanceof File && upload.size > 0) {
    if (upload.size > 3 * 1024 * 1024) throw new Error('La portada debe pesar como máximo 3 MB.');
    cover = new Uint8Array(await upload.arrayBuffer());
    type = imageType(cover);
    if (!type) throw new Error('La portada debe ser una imagen PNG, JPG o WebP.');
  }
  if ((cover || (previous?.imageUrl && !removeImage)) && !imageAlt) throw new Error('Describe la portada en el texto alternativo.');
  const updated = new Date().toISOString();
  const fields = [title, category, summary, challenge, solution, outcome, technologies, imageAlt, state, updated];
  if (previous) {
    db().prepare(`UPDATE projects SET title=?, category=?, summary=?, challenge=?, solution=?, outcome=?, technologies=?,
      image_alt=?, state=?, updated=?, image=CASE WHEN ? THEN ? ELSE image END,
      image_type=CASE WHEN ? THEN ? ELSE image_type END WHERE id=?`)
      .run(...fields, cover || removeImage ? 1 : 0, cover, cover || removeImage ? 1 : 0, type, id!);
    return { id: id!, state };
  }
  const slug = slugFor(title);
  const inserted = db().prepare(`INSERT INTO projects (title, category, summary, challenge, solution, outcome,
    technologies, image_alt, state, updated, slug, image, image_type) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(...fields, slug, cover, type);
  return { id: Number(inserted.lastInsertRowid), state };
}

export function saveInquiry(form: FormData) {
  const name = textField(form, 'name', { min: 2, max: 100, label: 'Nombre' });
  const email = textField(form, 'email', { min: 3, max: 180, label: 'Correo' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Escribe un correo válido.');
  const company = textField(form, 'company', { max: 130, label: 'Empresa' });
  const service = textField(form, 'service', { max: 100, label: 'Servicio' });
  const message = textField(form, 'message', { min: 15, max: 3000, label: 'Mensaje' });
  db().prepare('INSERT INTO inquiries (name,email,company,service,message,created) VALUES (?,?,?,?,?,?)')
    .run(name, email, company, service, message, new Date().toISOString());
}
export function inquiries() {
  return db().prepare('SELECT id, name, email, company, service, message, created FROM inquiries ORDER BY id DESC LIMIT 200')
    .all() as unknown as { id: number; name: string; email: string; company: string; service: string; message: string; created: string }[];
}
