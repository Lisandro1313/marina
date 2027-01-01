import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { readJson, withErrors } from '@/lib/http';
import dbConnect from '@/lib/mongodb';
import { reorderSchema } from '@/lib/validation';
import Product from '@/models/Product';

export const POST = withErrors(async (request: Request) => {
  await requireAdmin();
  const { productIds } = reorderSchema.parse(await readJson(request));

  await dbConnect();
  await Product.bulkWrite(
    productIds.map((id, order) => ({
      updateOne: { filter: { _id: id }, update: { $set: { order } } },
    }))
  );
  return NextResponse.json({ updated: productIds.length });
});
