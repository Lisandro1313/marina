import { createHash } from 'crypto';
import dbConnect from './mongodb';
import { clientIp } from './rate-limit';
import Analytics from '@/models/Analytics';

const ONE_DAY = 24 * 60 * 60 * 1000;

// Permite contar visitantes de un día sin guardar la IP. El secreto impide
// reconstruirla probando todas las direcciones.
export function visitorId(headers: Headers, date = new Date()) {
  const day = date.toISOString().slice(0, 10);
  const source = [process.env.NEXTAUTH_SECRET, day, clientIp(headers), headers.get('user-agent')];
  return createHash('sha256').update(source.join('|')).digest('hex').slice(0, 16);
}

interface Row {
  label: string;
  count: number;
}

function topProducts(type: 'view' | 'click', since: Date) {
  return Analytics.aggregate<Row>([
    { $match: { type, timestamp: { $gte: since } } },
    { $group: { _id: '$productId', count: { $sum: 1 } } },
    { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
    { $unwind: '$product' },
    { $sort: { count: -1 } },
    { $limit: 10 },
    { $project: { _id: 0, label: '$product.name', count: 1 } },
  ]);
}

function topCountries(since: Date) {
  return Analytics.aggregate<Row>([
    { $match: { type: 'visit', timestamp: { $gte: since } } },
    { $group: { _id: { $ifNull: ['$country', 'Sin datos'] }, count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 },
    { $project: { _id: 0, label: '$_id', count: 1 } },
  ]);
}

export async function getStats(days: number) {
  await dbConnect();
  const since = new Date(Date.now() - days * ONE_DAY);
  const timestamp = { $gte: since };

  const [visits, clicks, visitors, countries, mostViewed, mostClicked] = await Promise.all([
    Analytics.countDocuments({ type: 'visit', timestamp }),
    Analytics.countDocuments({ type: 'click', timestamp }),
    Analytics.distinct('visitor', { type: 'visit', timestamp }),
    topCountries(since),
    topProducts('view', since),
    topProducts('click', since),
  ]);

  return { visits, clicks, uniqueVisitors: visitors.length, countries, mostViewed, mostClicked };
}
