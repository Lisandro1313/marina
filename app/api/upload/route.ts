import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { HttpError, withErrors } from '@/lib/http';
import { isImage, MAX_IMAGE_BYTES, uploadImage } from '@/lib/images';

// El servidor sube la imagen con firma, así Cloudinary no necesita un preset
// abierto que cualquiera podría usar.
export const POST = withErrors(async (request: Request) => {
  await requireAdmin();

  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) throw new HttpError(400, 'Elegí una imagen');
  if (file.size > MAX_IMAGE_BYTES) throw new HttpError(413, 'La imagen supera los 4 MB');

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!isImage(bytes)) throw new HttpError(415, 'Solo se aceptan imágenes JPG, PNG o WebP');

  return NextResponse.json({ url: await uploadImage(bytes) }, { status: 201 });
});
