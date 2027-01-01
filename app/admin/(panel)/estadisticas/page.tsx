import Link from 'next/link';
import { getStats } from '@/lib/analytics';
import { requireAdminPage } from '@/lib/auth';

const PERIODS = [7, 30, 90];

interface Props {
  searchParams: Promise<{ dias?: string | string[] }>;
}

export default async function StatsPage({ searchParams }: Props) {
  await requireAdminPage();
  const { dias } = await searchParams;
  const days = PERIODS.find((period) => String(period) === dias) ?? 30;
  const stats = await getStats(days);

  return (
    <>
      <h1 className="text-4xl">Estadísticas</h1>
      <nav aria-label="Período" className="mt-5 flex flex-wrap gap-2">
        {PERIODS.map((period) => (
          <Link
            key={period}
            href={`/admin/estadisticas?dias=${period}`}
            aria-current={period === days ? 'page' : undefined}
            className="border border-ink px-4 py-2 hover:bg-foam aria-[current=page]:bg-ink aria-[current=page]:text-white"
          >
            {period} días
          </Link>
        ))}
      </nav>

      <dl className="mt-8 grid gap-6 border-y border-line py-6 sm:grid-cols-3">
        <Total label="Visitas a la portada" value={stats.visits} />
        <Total label="Visitantes distintos por día" value={stats.uniqueVisitors} />
        <Total label="Consultas por WhatsApp" value={stats.clicks} />
      </dl>

      <div className="mt-10 grid gap-10 lg:grid-cols-3">
        <Ranking title="Más vistos" rows={stats.mostViewed} />
        <Ranking title="Más consultados" rows={stats.mostClicked} />
        <Ranking title="Visitas por país" rows={stats.countries} />
      </div>
    </>
  );
}

function Total({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-ink-soft">{label}</dt>
      <dd className="font-display text-5xl font-bold">{value.toLocaleString('es-AR')}</dd>
    </div>
  );
}

function Ranking({ title, rows }: { title: string; rows: { label: string; count: number }[] }) {
  const max = rows[0]?.count ?? 1;

  return (
    <section>
      <h2 className="text-2xl">{title}</h2>
      {rows.length === 0 && <p className="mt-4 text-ink-soft">Sin datos en este período.</p>}
      <ol className="mt-4 space-y-3">
        {rows.map((row) => (
          <li key={row.label}>
            <div className="flex justify-between gap-4">
              <span>{row.label}</span>
              <span className="font-semibold">{row.count.toLocaleString('es-AR')}</span>
            </div>
            <div className="mt-1 h-1.5 bg-sea" style={{ width: `${(row.count / max) * 100}%` }} />
          </li>
        ))}
      </ol>
    </section>
  );
}
