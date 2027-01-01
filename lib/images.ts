import { v2 as cloudinary } from 'cloudinary';
import { HttpError } from './http';

// Las funciones de Vercel aceptan hasta 4,5 MB por pedido.
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

// Mira los primeros bytes: la extensión y el Content-Type los elige quien sube.
export function isImage(bytes: Uint8Array) {
  const ascii = (start: number, end: number) =>
    String.fromCharCode(...bytes.subarray(start, end));

  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes[0] === 0x89 && ascii(1, 4) === 'PNG';
  const isWebp = ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP';
  return isJpeg || isPng || isWebp;
}

export async function uploadImage(bytes: Buffer): Promise<string> {
  const credentials = {
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  };
  if (!credentials.cloud_name || !credentials.api_key || !credentials.api_secret) {
    throw new HttpError(503, 'Faltan las variables de Cloudinary en el servidor');
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        ...credentials,
        folder: 'bikimar',
        transformation: [{ width: 1600, height: 2000, crop: 'limit', quality: 'auto' }],
      },
      (error, result) => (result ? resolve(result.secure_url) : reject(error))
    );
    stream.end(bytes);
  });
}
