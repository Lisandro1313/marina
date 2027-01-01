import { NextResponse } from 'next/server';
import { notifyOrder } from '@/lib/email';
import { readJson, withErrors } from '@/lib/http';
import { createOrder } from '@/lib/orders';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { getSettingsOrDefaults } from '@/lib/store';
import { orderSchema } from '@/lib/validation';
import { orderMessage, whatsappUrl } from '@/lib/whatsapp';

const TEN_MINUTES = 10 * 60 * 1000;

export const POST = withErrors(async (request: Request) => {
  rateLimit(`order:${clientIp(request.headers)}`, 5, TEN_MINUTES);

  const input = orderSchema.parse(await readJson(request));
  const order = await createOrder(input);
  await notifyOrder(order);

  const { whatsappNumber } = await getSettingsOrDefaults();
  return NextResponse.json(
    {
      orderNumber: order.orderNumber,
      totalAmount: order.totalAmount,
      whatsappUrl: whatsappUrl(whatsappNumber, orderMessage(order)),
    },
    { status: 201 }
  );
});
