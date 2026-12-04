import Link from 'next/link';
import { CourseCard } from '@/components/ui';
import { Icon, type IconName } from '@/components/icons';
import { Spotlight } from '@/components/spotlight';
import { publishedCourses, teacherName } from '@/lib/queries';
import { EMOOD_URL } from '@/lib/format';
import { getRecursos } from '@/lib/caiipedia';

const FEATURES: { icon: IconName; title: string; text: string; cta: string; href: string }[] = [
  { icon: 'award', title: 'Certificado con QR', text: 'Cada certificado tiene un código único que cualquiera puede verificar online.', cta: 'Verificar uno', href: '/certificados' },
  { icon: 'star', title: 'Estrellas en tu perfil', text: 'Por cada curso aprobado sumás una estrella en tu perfil público.', cta: 'Empezar a sumar', href: '/cursos' },
  { icon: 'card', title: 'Mercado Pago o transferencia', text: 'Pagá con tarjeta, dinero en cuenta o transferí y subí el comprobante.', cta: 'Ver cursos', href: '/cursos' },
  { icon: 'users', title: 'Especialistas de la comunidad', text: 'Publicá tu curso, nosotros lo revisamos y lo ponemos a la venta.', cta: 'Quiero enseñar', href: '/mi-cuenta#docente' },
];

export default async function Home() {
  const [courses, recursos] = await Promise.all([publishedCourses({ limit: 6 }), getRecursos()]);
  const destacados = recursos.slice(0, 4);
  return (
    <>
      <section className="hero">
        <img
          className="hero-bg" src="/hero.jpg" srcSet="/hero-900.jpg 900w, /hero.jpg 1584w" sizes="100vw"
          width={1584} height={672} fetchPriority="high" alt="" aria-hidden="true"
        />
        <div className="container">
          <span className="badge brand">Un producto de HUEHACI</span>
          <h1 style={{ marginTop: 14 }}>Aprender para <em>generar impacto</em></h1>
          <p className="lead">Formación práctica para acompañar personas, fortalecer comunidades y emprender con propósito.</p>
          <p className="hero-note">Cursos para operadores sociocomunitarios, emprendedores socioeducativos y agentes de desarrollo humano y económico, con certificado verificable por QR.</p>
          <div className="row" style={{ marginTop: 24 }}>
            <Link href="/cursos" className="btn">Ver cursos</Link>
            <Link href="/mi-cuenta#docente" className="btn secondary">Quiero enseñar</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Spotlight className="features">
            {FEATURES.map((f, i) => (
              <Link key={f.title} href={f.href} className="feature" style={{ '--i': i } as React.CSSProperties}>
                <span className="ic"><Icon name={f.icon} size={22} /></span>
                <h3>{f.title}</h3>
                <p className="muted small">{f.text}</p>
                <span className="more">{f.cta} <Icon name="arrow" size={16} /></span>
              </Link>
            ))}
          </Spotlight>
        </div>
      </section>


      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="row between" style={{ marginBottom: 18 }}>
            <h2 style={{ margin: 0 }}>Cursos recientes</h2>
            <Link href="/cursos" className="btn ghost sm">Ver todos <Icon name="arrow" size={16} /></Link>
          </div>
          {courses.length ? (
            <Spotlight className="grid">{courses.map((c, i) => <CourseCard key={c.id} c={c} teacher={teacherName(c.owner)} index={i} />)}</Spotlight>
          ) : (
            <div className="card flat muted">Todavía no hay cursos publicados.</div>
          )}
        </div>
      </section>

      {destacados.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }} aria-labelledby="caiipedia-title">
          <div className="container">
            <div className="cp-home">
              <div className="cp-home-copy">
                <span className="badge brand">Biblioteca HUEHACI</span>
                <h2 id="caiipedia-title">Caii<em>pedia</em></h2>
                <p>Manuales, libros, catálogos y herramientas para acompañar el desarrollo humano, económico, cultural y la innovación en territorio.</p>
                <Link href="/caiipedia" className="btn">Explorar la biblioteca <Icon name="arrow" size={16} /></Link>
                <span className="small muted">{recursos.length} recursos disponibles</span>
              </div>
              <div className="cp-home-covers">
                {destacados.map((r) => (
                  <Link key={r.id} href={`/caiipedia/${r.id}`} className="cp-home-cover" title={r.title}>
                    {r.cover ? <img src={r.cover} alt={r.title} loading="lazy" /> : <span>{r.title}</span>}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="section" style={{ paddingTop: 0 }} aria-labelledby="emood-title">
        <div className="container">
          <div className="emood">
            <div className="emood-copy">
              <span className="badge brand">Del aprendizaje a la acción</span>
              <h2 id="emood-title">¿Querés emprender y generar impacto?</h2>
              <p>
                Lo que aprendés en Acaiidemia lo podés poner en práctica con <strong>E‑Mood</strong>, la plataforma de HUEHACI que convierte
                necesidades concretas en módulos operativos que emprendedores, prestadores y equipos territoriales pueden ejecutar y replicar.
              </p>
              <a className="btn" href={EMOOD_URL} target="_blank" rel="noopener noreferrer">
                Conocer E‑Mood <Icon name="external" size={16} />
              </a>
            </div>
            <ul className="emood-steps">
              <li><span className="ic"><Icon name="sparkles" size={20} /></span><div><strong>Diseña</strong><span>Detecta oportunidades de trabajo y servicios.</span></div></li>
              <li><span className="ic"><Icon name="layers" size={20} /></span><div><strong>Sistematiza</strong><span>Ordena módulos con evidencia y seguimiento.</span></div></li>
              <li><span className="ic"><Icon name="growth" size={20} /></span><div><strong>Escala</strong><span>Replica modelos operativos en territorio.</span></div></li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
