import type { Types } from 'mongoose';
import { HttpError } from './http';
import Product from '@/models/Product';

interface StockItem {
  product: Types.ObjectId;
  productName: string;
  quantity: number;
}

const addToStock = ({ product, quantity }: StockItem) =>
  Product.updateOne({ _id: product }, { $inc: { stock: quantity } });

// El stock es por producto: dos talles del mismo salen de la misma cantidad.
function groupByProduct(items: StockItem[]) {
  const groups = new Map<string, StockItem>();
  for (const { product, productName, quantity } of items) {
    const previous = groups.get(product.toString())?.quantity ?? 0;
    groups.set(product.toString(), { product, productName, quantity: previous + quantity });
  }
  return [...groups.values()];
}

// La condición y el descuento van en la misma operación. Leer el stock y
// descontarlo después dejaría que dos pedidos se lleven la última unidad.
export async function takeStock(items: StockItem[]) {
  const taken: StockItem[] = [];
  for (const item of groupByProduct(items)) {
    const { modifiedCount } = await Product.updateOne(
      { _id: item.product, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } }
    );
    if (modifiedCount === 0) {
      await returnStock(taken);
      throw await notEnoughStock(item);
    }
    taken.push(item);
  }
}

export async function returnStock(items: StockItem[]) {
  await Promise.all(items.map(addToStock));
}

async function notEnoughStock({ product, productName }: StockItem) {
  const stock = (await Product.findById(product))?.stock ?? 0;
  const message =
    stock === 0
      ? `${productName} no tiene stock. Sacalo del pedido para continuar.`
      : `Stock disponible de ${productName}: ${stock}. Cambiá la cantidad para continuar.`;
  return new HttpError(409, message);
}
