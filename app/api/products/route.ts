import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { readJson, withErrors } from '@/lib/http';
import dbConnect from '@/lib/mongodb';
import { productSchema } from '@/lib/validation';
import Product from '@/models/Product';

export const POST = withErrors(async (request: Request) => {
  await requireAdmin();
  const input = productSchema.parse(await readJson(request));

  await dbConnect();
  const last = await Product.findOne().sort({ order: -1 });
  const product = await Product.create({ ...input, order: last ? last.order + 1 : 0 });
  return NextResponse.json({ id: product._id.toString() }, { status: 201 });
});
