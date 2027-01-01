import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { HttpError, readJson, requireObjectId, withErrors } from '@/lib/http';
import dbConnect from '@/lib/mongodb';
import { productChangesSchema } from '@/lib/validation';
import Product from '@/models/Product';

type Context = { params: Promise<{ id: string }> };

export const PUT = withErrors(async (request: Request, { params }: Context) => {
  await requireAdmin();
  const id = requireObjectId((await params).id);
  const input = productChangesSchema.parse(await readJson(request));

  await dbConnect();
  const product = await Product.findByIdAndUpdate(id, input);
  if (!product) throw new HttpError(404, 'Ese producto no existe');
  return NextResponse.json({ id });
});

export const DELETE = withErrors(async (_request: Request, { params }: Context) => {
  await requireAdmin();
  const id = requireObjectId((await params).id);

  await dbConnect();
  const product = await Product.findByIdAndDelete(id);
  if (!product) throw new HttpError(404, 'Ese producto no existe');
  return new NextResponse(null, { status: 204 });
});
