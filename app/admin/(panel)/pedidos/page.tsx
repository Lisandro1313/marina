import Link from 'next/link';
import OrderCard from '@/components/admin/OrderCard';
import { requireAdminPage } from '@/lib/auth';
import { capitalize } from '@/lib/format';
import { getOrders } from '@/lib/store';
import { ORDER_STATUSES } from '@/lib/types';

interface Props {
  searchParams: Promise<{ estado?: string | string[] }>;
}

export default async function AdminOrdersPage({ searchParams }: Props) {
  await requireAdminPage();
  const { estado } = await searchParams;
  const selected = ORDER_STATUSES.find((status) => status === estado);
  const orders = await getOrders(selected);

  return (
    <>
      <h1 className="text-4xl">Pedidos</h1>
      <nav aria-label="Filtrar por estado" className="mt-5 flex flex-wrap gap-2">
        {[undefined, ...ORDER_STATUSES].map((status) => (
          <Link
            key={status ?? 'todos'}
            href={status ? `/admin/pedidos?estado=${status}` : '/admin/pedidos'}
            aria-current={status === selected ? 'page' : undefined}
            className="border border-ink px-4 py-2 hover:bg-foam aria-[current=page]:bg-ink aria-[current=page]:text-white"
          >
            {status ? capitalize(status) : 'Todos'}
          </Link>
        ))}
      </nav>
      {orders.length === 0 ? (
        <p className="mt-8 bg-foam p-8">
          {selected ? `No hay pedidos con estado "${selected}".` : 'Todavía no llegaron pedidos.'}
        </p>
      ) : (
        <ul className="mt-8 space-y-5">
          {orders.map((order) => (
            <OrderCard key={order._id} order={order} />
          ))}
        </ul>
      )}
    </>
  );
}
