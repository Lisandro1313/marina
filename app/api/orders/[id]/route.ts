import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { HttpError, readJson, requireObjectId, withErrors } from '@/lib/http';
import dbConnect from '@/lib/mongodb';
import { orderStatusSchema } from '@/lib/validation';
import Order from '@/models/Order';

type Context = { params: Promise<{ id: string }> };

export const PATCH = withErrors(async (request: Request, { params }: Context) => {
  await requireAdmin();
  const id = requireObjectId((await params).id);
  const { status } = orderStatusSchema.parse(await readJson(request));

  await dbConnect();
  const order = await Order.findByIdAndUpdate(id, { status });
  if (!order) throw new HttpError(404, 'Ese pedido no existe');
  return NextResponse.json({ status });
});

export const DELETE = withErrors(async (_request: Request, { params }: Context) => {
  await requireAdmin();
  const id = requireObjectId((await params).id);

  await dbConnect();
  const order = await Order.findByIdAndDelete(id);
  if (!order) throw new HttpError(404, 'Ese pedido no existe');
  return new NextResponse(null, { status: 204 });
});
