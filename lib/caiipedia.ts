import 'server-only';

/**
 * Caiipedia: biblioteca de recursos de HUEHACI (manuales, libros, catálogos, herramientas…).
 * Los datos viven en el repositorio público agustinajait/huehaci-data (db.json), el mismo que
 * usa caiipedia.huehaci.com, así que lo que se cargue allá aparece acá solo.
 */
const DB_URL = 'https://raw.githubusercontent.com/agustinajait/huehaci-data/main/db.json';

type RawColeccion = { eje?: string; sub?: string; ejeLabel?: string; subLabel?: string };
type RawFile = { name?: string; ext?: string; size?: string; ghUrl?: string };
type RawLink = string | { url?: string; label?: string; title?: string; name?: string };
type RawEntry = {
  id: number | string; title?: string; tipo?: string; desc?: string; colecciones?: RawColeccion[];
  tags?: string[]; coverGhUrl?: string; coverDataUrl?: string; soon?: boolean; visibility?: string;
  links?: RawLink[]; files?: RawFile[]; date?: string;
};

export interface Recurso {
  id: string;
  title: string;
  tipo: string;
  desc: string;
  ejes: { eje: string; sub: string }[];
  tags: string[];
  cover: string | null;
  soon: boolean;
  files: { name: string; ext: string; size: string; url: string }[];
  links: { url: string; label: string }[];
  date: string;
}

const https = (u?: string | null) => (u && /^https:\/\//i.test(u) ? u : null);

/** Nombre legible de un archivo subido ("1775655705586_MANUAL_CAIPLI_.pdf" → "MANUAL CAIPLI"). */
function fileLabel(name: string) {
  return name.replace(/^(\d{10,}_)+/, '').replace(/\.[a-z0-9]+$/i, '').replace(/_+/g, ' ').trim() || 'Archivo';
}

function normalize(e: RawEntry): Recurso {
  const ejes: Recurso['ejes'] = [];
  for (const c of e.colecciones ?? []) {
    const eje = (c.ejeLabel ?? '').trim();
    if (!eje) continue;
    const sub = (c.subLabel ?? '').trim();
    if (!ejes.some((x) => x.eje === eje && x.sub === sub)) ejes.push({ eje, sub });
  }
  // Si un eje aparece con y sin subeje, alcanza con mostrarlo con subeje
  const compact = ejes.filter((x) => x.sub || !ejes.some((y) => y.eje === x.eje && y.sub));
  return {
    id: String(e.id),
    title: (e.title ?? '').trim() || 'Sin título',
    tipo: (e.tipo ?? '').trim(),
    desc: (e.desc ?? '').trim(),
    ejes: compact,
    tags: (e.tags ?? []).map((t) => t.trim()).filter(Boolean),
    cover: https(e.coverGhUrl) ?? https(e.coverDataUrl),
    soon: !!e.soon,
    files: (e.files ?? []).flatMap((f) => {
      const url = https(f.ghUrl);
      return url ? [{ name: fileLabel(f.name ?? ''), ext: (f.ext ?? '').toUpperCase(), size: f.size ?? '', url }] : [];
    }),
    links: (e.links ?? []).flatMap((l) => {
      const url = https(typeof l === 'string' ? l : l.url);
      if (!url) return [];
      const label = typeof l === 'string' ? '' : (l.label || l.title || l.name || '');
      return [{ url, label: label || new URL(url).hostname.replace(/^www\./, '') }];
    }),
    date: (e.date ?? '').trim(),
  };
}

/** Recursos públicos, primero los disponibles y después los "próximamente". Se refresca cada 5 minutos. */
export async function getRecursos(): Promise<Recurso[]> {
  try {
    const res = await fetch(DB_URL, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    const data = (await res.json()) as RawEntry[];
    if (!Array.isArray(data)) return [];
    return data
      .filter((e) => (e.visibility ?? 'public') === 'public')
      .map(normalize)
      .sort((a, b) => Number(a.soon) - Number(b.soon));
  } catch {
    return [];
  }
}

export async function getRecurso(id: string) {
  return (await getRecursos()).find((r) => r.id === id) ?? null;
}

/** Ejes con sus subejes, en el orden en que aparecen. */
export function ejesDe(recursos: Recurso[]) {
  const map = new Map<string, Set<string>>();
  for (const r of recursos) for (const { eje, sub } of r.ejes) {
    if (!map.has(eje)) map.set(eje, new Set());
    if (sub) map.get(eje)!.add(sub);
  }
  return [...map].map(([eje, subs]) => ({ eje, subs: [...subs].sort((a, b) => a.localeCompare(b, 'es')) }));
}

export const tiposDe = (recursos: Recurso[]) =>
  [...new Set(recursos.map((r) => r.tipo).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));

export function textoBusqueda(r: Recurso) {
  return [r.title, r.tipo, r.desc, ...r.tags, ...r.ejes.flatMap((e) => [e.eje, e.sub])].join(' ')
    .normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}
