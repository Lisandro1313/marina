import { z } from 'zod';
import { CATEGORIES, ORDER_STATUSES, SIZES } from './types';

const text = (field: string, max: number) =>
  z
    .string(`${field}: falta completarlo`)
    .trim()
    .min(1, `${field}: falta completarlo`)
    .max(max, `${field}: máximo ${max} caracteres`);

const optionalText = (field: string, max: number) =>
  z
    .string(`${field}: tiene que ser texto`)
    .trim()
    .max(max, `${field}: máximo ${max} caracteres`)
    .optional();

const objectId = z
  .string('Identificador inválido')
  .regex(/^[a-f\d]{24}$/i, 'Identificador inválido');

// next/image rompe la página si recibe un dominio que no está permitido.
const imageUrl = z
  .string('Imagen inválida')
  .max(500, 'Imagen inválida')
  .refine(
    (url) => url.startsWith('/marina/') || url.startsWith('https://res.cloudinary.com/'),
    'Las imágenes tienen que subirse desde el panel'
  );

export const productSchema = z.object({
  name: text('Nombre', 120),
  description: text('Descripción', 2000),
  price: z
    .number('Precio: tiene que ser un número')
    .positive('Precio: tiene que ser mayor a cero')
    .max(100_000_000, 'Precio: es demasiado alto'),
  images: z
    .array(imageUrl, 'Imágenes: formato inválido')
    .min(1, 'Subí al menos una imagen')
    .max(10, 'Máximo 10 imágenes'),
  category: z.enum(CATEGORIES, 'Categoría inválida'),
  style: optionalText('Estilo', 60),
  pattern: optionalText('Estampado', 60),
  stitching: optionalText('Costuras', 60),
  sizes: z.array(z.enum(SIZES, 'Talle inválido')).min(1, 'Elegí al menos un talle'),
  colors: z.array(text('Color', 40)).max(20, 'Máximo 20 colores'),
  stock: z
    .number('Stock: tiene que ser un número')
    .int('Stock: tiene que ser un número entero')
    .min(0, 'Stock: no puede ser negativo'),
  active: z.boolean('Visible: valor inválido'),
});

// Al editar, el stock solo llega si la dueña lo cambió.
export const productChangesSchema = productSchema.partial({ stock: true });

export const reorderSchema = z.object({
  productIds: z.array(objectId, 'Lista de productos inválida').min(1).max(500),
});

export const orderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: objectId,
        size: z.enum(SIZES, 'Talle inválido'),
        quantity: z
          .number('Cantidad inválida')
          .int('Cantidad inválida')
          .min(1, 'Cantidad inválida')
          .max(20, 'Máximo 20 unidades por producto'),
      }),
      'El pedido no tiene productos'
    )
    .min(1, 'El pedido no tiene productos')
    .max(30, 'El pedido tiene demasiados productos'),
  customer: z.object(
    {
      name: text('Nombre', 100),
      phone: z
        .string('Teléfono: falta completarlo')
        .trim()
        .regex(/^[\d\s()+-]{6,25}$/, 'Teléfono: revisá el número'),
      email: z.union([z.literal(''), z.email()], 'Email: revisá la dirección').optional(),
      address: optionalText('Dirección', 200),
      city: optionalText('Ciudad', 80),
      province: optionalText('Provincia', 80),
      postalCode: optionalText('Código postal', 10),
    },
    'Faltan tus datos'
  ),
  notes: optionalText('Notas', 500),
});

export const orderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES, 'Estado inválido'),
});

export const settingsSchema = z.object({
  whatsappNumber: z
    .string('WhatsApp: falta completarlo')
    .regex(/^\d{10,15}$/, 'WhatsApp: solo números, con código de país'),
  instagramUrl: z
    .string('Instagram: dirección inválida')
    .regex(/^https:\/\/(www\.)?instagram\.com\/[\w.]+\/?$/, 'Instagram: dirección inválida'),
  bannerText: z.string().trim().max(300, 'Franja superior: máximo 300 caracteres'),
  heroImages: z.array(imageUrl).max(3, 'La portada usa hasta 3 imágenes'),
  heroTitle: text('Título', 60),
  heroSubtitle: text('Subtítulo', 80),
  heroDescription: z.string().trim().max(300, 'Texto de portada: máximo 300 caracteres'),
  footerTitle: text('Título del pie', 60),
  footerSubtitle: z.string().trim().max(120, 'Subtítulo del pie: máximo 120 caracteres'),
  footerDescription: z.string().trim().max(200, 'Texto del pie: máximo 200 caracteres'),
});

export const eventSchema = z
  .object({
    type: z.enum(['visit', 'view', 'click'], 'Evento inválido'),
    productId: objectId.optional(),
  })
  .refine((event) => event.type === 'visit' || event.productId, 'Falta el producto');

export type OrderInput = z.infer<typeof orderSchema>;
