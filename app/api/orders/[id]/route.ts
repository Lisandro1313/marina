import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { readJson, requireObjectId, withErrors } from '@/lib/http';
import { changeOrderStatus, deleteOrder } from '@/lib/orders';
import { orderStatusSchema } from '@/lib/validation';

type Context = { params: Promise<{ id: string }> };

export const PATCH = withErrors(async (request: Request, { params }: Context) => {
  await requireAdmin();
  const id = requireObjectId((await params).id);
  const { status } = orderStatusSchema.parse(await readJson(request));
  await changeOrderStatus(id, status);
  return NextResponse.json({ status });
});

export const DELETE = withErrors(async (_request: Request, { params }: Context) => {
  await requireAdmin();
  const id = requireObjectId((await params).id);
  await deleteOrder(id);
  return new NextResponse(null, { status: 204 });
});
