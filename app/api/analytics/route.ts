import { NextResponse } from 'next/server';
import { visitorId } from '@/lib/analytics';
import { readJson, withErrors } from '@/lib/http';
import dbConnect from '@/lib/mongodb';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { eventSchema } from '@/lib/validation';
import Analytics from '@/models/Analytics';

const ONE_MINUTE = 60 * 1000;

export const POST = withErrors(async (request: Request) => {
  const { headers } = request;
  rateLimit(`event:${clientIp(headers)}`, 60, ONE_MINUTE);
  const event = eventSchema.parse(await readJson(request));

  await dbConnect();
  await Analytics.create({
    ...event,
    visitor: visitorId(headers),
    country: headers.get('x-vercel-ip-country') ?? undefined,
  });
  return new NextResponse(null, { status: 204 });
});
