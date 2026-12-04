import Link from 'next/link';
import { Icon } from '@/components/icons';
import { Spotlight } from '@/components/spotlight';
import { ejesDe, getRecursos, textoBusqueda, tiposDe, type Recurso } from '@/lib/caiipedia';

export const metadata = {
  title: 'Caiipedia',
  description: 'Caiipedia: la biblioteca de HUEHACI con manuales, libros, catálogos y herramientas para el desarrollo humano, económico, cultural y la innovación.',
};

type SP = { q?: string; eje?: string; sub?: string; tipo?: string };

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

function hrefWith(sp: SP, patch: Partial<SP>) {
  const next = { ...sp, ...patch };
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(next)) if (v) qs.set(k, v);
  const s = qs.toString();
  return s ? `/caiipedia?${s}` : '/caiipedia';
}

export default async function Caiipedia({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const all = await getRecursos();
  const ejes = ejesDe(all);
  const tipos = tiposDe(all);
  const subs = ejes.find((e) => e.eje === sp.eje)?.subs ?? [];

  let list = all;
  if (sp.eje) list = list.filter((r) => r.ejes.some((e) => e.eje === sp.eje && (!sp.sub || e.sub === sp.sub)));
  if (sp.tipo) list = list.filter((r) => r.tipo === sp.tipo);
  if (sp.q) { const q = norm(sp.q); list = list.filter((r) => textoBusqueda(r).includes(q)); }
  const filtering = !!(sp.q || sp.eje || sp.tipo);

  return (
    <>
      <section className="cp-hero">
        <div className="container">
          <span className="badge brand">Biblioteca HUEHACI</span>
          <h1>Caii<em>pedia</em></h1>
          <p className="lead">Manuales, libros, catálogos y herramientas para acompañar el desarrollo humano, económico, cultural y la innovación en territorio.</p>
          <form className="cp-search" action="/caiipedia" role="search">
            {sp.eje && <input type="hidden" name="eje" value={sp.eje} />}
            {sp.sub && <input type="hidden" name="sub" value={sp.sub} />}
            {sp.tipo && <input type="hidden" name="tipo" value={sp.tipo} />}
            <input type="search" name="q" defaultValue={sp.q} placeholder="Buscá por título, tema o palabra clave" aria-label="Buscar en Caiipedia" />
            <button className="btn" type="submit">Buscar</button>
          </form>
        </div>
      </section>

      <div className="container section" style={{ paddingTop: 28 }}>
        {ejes.length > 0 && (
          <div className="cp-filters">
            <div className="cp-filter-row">
              <span className="cp-filter-label">Eje</span>
              <nav className="chips" aria-label="Filtrar por eje">
                <Link href={hrefWith(sp, { eje: undefined, sub: undefined })} className={!sp.eje ? 'active' : ''}>Todos</Link>
                {ejes.map((e) => <Link key={e.eje} href={hrefWith(sp, { eje: e.eje, sub: undefined })} className={sp.eje === e.eje ? 'active' : ''}>{e.eje}</Link>)}
              </nav>
            </div>
            {subs.length > 0 && (
              <div className="cp-filter-row">
                <span className="cp-filter-label">Subeje</span>
                <nav className="chips sm" aria-label="Filtrar por subeje">
                  <Link href={hrefWith(sp, { sub: undefined })} className={!sp.sub ? 'active' : ''}>Todos</Link>
                  {subs.map((s) => <Link key={s} href={hrefWith(sp, { sub: s })} className={sp.sub === s ? 'active' : ''}>{s}</Link>)}
                </nav>
              </div>
            )}
            {tipos.length > 1 && (
              <div className="cp-filter-row">
                <span className="cp-filter-label">Tipo</span>
                <nav className="chips sm" aria-label="Filtrar por tipo">
                  <Link href={hrefWith(sp, { tipo: undefined })} className={!sp.tipo ? 'active' : ''}>Todos</Link>
                  {tipos.map((t) => <Link key={t} href={hrefWith(sp, { tipo: t })} className={sp.tipo === t ? 'active' : ''}>{t}</Link>)}
                </nav>
              </div>
            )}
          </div>
        )}

        <div className="row between" style={{ margin: '6px 0 16px' }}>
          <p className="muted small" style={{ margin: 0 }}>
            {list.length} {list.length === 1 ? 'recurso' : 'recursos'}{sp.q ? <> para “<strong>{sp.q}</strong>”</> : null}
          </p>
          {filtering && <Link href="/caiipedia" className="btn ghost sm">Limpiar filtros</Link>}
        </div>

        {list.length ? (
          <Spotlight className="cp-grid">
            {list.map((r, i) => <RecursoCard key={r.id} r={r} index={i} />)}
          </Spotlight>
        ) : (
          <div className="card flat muted">
            {all.length ? 'No encontramos recursos con esos filtros. Probá con otra búsqueda.' : 'No pudimos cargar la biblioteca en este momento. Probá de nuevo en unos minutos.'}
          </div>
        )}
      </div>
    </>
  );
}

function RecursoCard({ r, index }: { r: Recurso; index: number }) {
  return (
    <Link href={`/caiipedia/${r.id}`} className="course-card cp-card" style={{ '--i': index } as React.CSSProperties}>
      <div className="cp-cover">
        {r.cover ? <img src={r.cover} alt="" loading="lazy" /> : <Icon name="layers" size={40} />}
        {r.soon && <span className="cp-soon">Próximamente</span>}
      </div>
      <div className="body">
        {r.tipo && <span className="badge brand">{r.tipo}</span>}
        <h3>{r.title}</h3>
        {r.desc && <p className="muted small cp-desc">{r.desc}</p>}
        <div className="cp-ejes">
          {r.ejes.slice(0, 3).map((e) => <span key={e.eje + e.sub} className="cp-eje">{e.sub || e.eje}</span>)}
        </div>
      </div>
    </Link>
  );
}
