import { cache } from 'react';
import { isValidObjectId } from 'mongoose';
import dbConnect from './mongodb';
import { DEFAULT_SETTINGS } from './default-settings';
import type { Order, OrderStatus, Product, Settings } from './types';
import ProductModel from '@/models/Product';
import OrderModel from '@/models/Order';
import SettingsModel from '@/models/Settings';

// Los ObjectId y las fechas no se pueden pasar a un componente de cliente;
// JSON los convierte en texto.
const toPlain = <T>(document: unknown): T => JSON.parse(JSON.stringify(document));

export async function getActiveProducts() {
  await dbConnect();
  return toPlain<Product[]>(await ProductModel.find({ active: true }).sort({ order: 1 }).lean());
}

export async function getAllProducts() {
  await dbConnect();
  return toPlain<Product[]>(await ProductModel.find().sort({ order: 1 }).lean());
}

// La ficha lo pide dos veces, para el título y para el contenido.
export const getProduct = cache(async (id: string) => {
  if (!isValidObjectId(id)) return null;
  await dbConnect();
  return toPlain<Product | null>(await ProductModel.findById(id).lean());
});

export async function getOrders(status?: OrderStatus) {
  await dbConnect();
  const filter = status ? { status } : {};
  return toPlain<Order[]>(await OrderModel.find(filter).sort({ createdAt: -1 }).limit(200).lean());
}

export async function getSettings(): Promise<Settings> {
  await dbConnect();
  const fields = Object.keys(DEFAULT_SETTINGS).join(' ');
  const saved = await SettingsModel.findOne().select(`${fields} -_id`).lean();
  const settings = { ...DEFAULT_SETTINGS, ...toPlain<Partial<Settings> | null>(saved) };
  if (settings.heroImages.length === 0) settings.heroImages = DEFAULT_SETTINGS.heroImages;
  return settings;
}

// La tienda tiene que mostrar el contacto aunque la base no responda.
export const getSettingsOrDefaults = cache(async () => {
  try {
    return await getSettings();
  } catch (error) {
    console.error('No se pudo leer la configuración:', error);
    return DEFAULT_SETTINGS;
  }
});
