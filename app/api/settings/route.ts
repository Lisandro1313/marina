import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { readJson, withErrors } from '@/lib/http';
import dbConnect from '@/lib/mongodb';
import { settingsSchema } from '@/lib/validation';
import Settings from '@/models/Settings';

export const PUT = withErrors(async (request: Request) => {
  await requireAdmin();
  const input = settingsSchema.parse(await readJson(request));

  await dbConnect();
  await Settings.findOneAndUpdate({}, input, { upsert: true });
  return NextResponse.json({ saved: true });
});
