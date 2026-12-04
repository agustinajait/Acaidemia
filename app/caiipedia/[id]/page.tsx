import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/icons';
import { getRecurso } from '@/lib/caiipedia';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const r = await getRecurso((await params).id);
  return r ? { title: `${r.title} · Caiipedia`, description: r.desc || `${r.tipo} de la biblioteca Caiipedia de HUEHACI.` } : { title: 'Caiipedia' };
}

export default async function RecursoPage({ params }: { params: Promise<{ id: string }> }) {
  const r = await getRecurso((await params).id);
  if (!r) notFound();

  return (
    <div className="container section">
      <Link href="/caiipedia" className="small muted">← Caiipedia</Link>
      <div className="cp-detail">
        <div className="cp-cover cp-cover-lg">
          {r.cover ? <img src={r.cover} alt={`Tapa de ${r.title}`} /> : <Icon name="layers" size={56} />}
          {r.soon && <span className="cp-soon">Próximamente</span>}
        </div>

        <div className="stack">
          <div className="row">
            {r.tipo && <span className="badge brand">{r.tipo}</span>}
            {r.date && <span className="small muted">{r.date}</span>}
          </div>
          <h1 style={{ margin: 0 }}>{r.title}</h1>
          {r.desc && <p className="muted" style={{ fontSize: '1.08rem', whiteSpace: 'pre-line' }}>{r.desc}</p>}

          {r.ejes.length > 0 && (
            <div>
              <h4 className="cp-h">Ejes</h4>
              <div className="cp-ejes">
                {r.ejes.map((e) => (
                  <Link key={e.eje + e.sub} className="cp-eje" href={`/caiipedia?eje=${encodeURIComponent(e.eje)}${e.sub ? `&sub=${encodeURIComponent(e.sub)}` : ''}`}>
                    {e.eje}{e.sub ? ` · ${e.sub}` : ''}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {r.tags.length > 0 && (
            <div>
              <h4 className="cp-h">Temas</h4>
              <div className="cp-ejes">{r.tags.map((t) => <Link key={t} className="cp-eje" href={`/caiipedia?q=${encodeURIComponent(t)}`}>#{t}</Link>)}</div>
            </div>
          )}

          <div className="card flat cp-access">
            {r.files.length || r.links.length ? (
              <>
                <h4 className="cp-h" style={{ marginTop: 0 }}>Acceder al recurso</h4>
                <div className="stack" style={{ gap: 10 }}>
                  {r.files.map((f) => (
                    <a key={f.url} className="cp-file" href={f.url} target="_blank" rel="noopener noreferrer">
                      <span className="cp-file-ic">{f.ext || 'ARCHIVO'}</span>
                      <span style={{ flex: 1 }}><strong>{f.name}</strong>{f.size && <span className="small muted"> · {f.size}</span>}</span>
                      <span className="btn sm">Descargar</span>
                    </a>
                  ))}
                  {r.links.map((l) => (
                    <a key={l.url} className="cp-file" href={l.url} target="_blank" rel="noopener noreferrer">
                      <span className="cp-file-ic"><Icon name="external" size={18} /></span>
                      <span style={{ flex: 1 }}><strong>{l.label}</strong></span>
                      <span className="btn secondary sm">Abrir</span>
                    </a>
                  ))}
                </div>
              </>
            ) : (
              <p className="muted" style={{ margin: 0 }}>
                {r.soon ? 'Este recurso estará disponible próximamente.' : 'Este recurso todavía no tiene archivos para descargar.'}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
