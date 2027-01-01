export const CATEGORIES = ['bikini', 'enteriza', 'tankini', 'pareo', 'accesorio'] as const;
export const SIZES = ['S', 'M', 'L', 'XL'] as const;
export const ORDER_STATUSES = [
  'pendiente',
  'preparando',
  'enviado',
  'entregado',
  'cancelado',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  category: string;
  style?: string;
  pattern?: string;
  stitching?: string;
  sizes: string[];
  colors: string[];
  stock: number;
  active: boolean;
}

export interface OrderItem {
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  size: string;
}

export interface Customer {
  name: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  province?: string;
  postalCode?: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  customer: Customer;
  totalAmount: number;
  status: OrderStatus;
  notes?: string;
  createdAt: string;
}

// Lo que necesitan el mensaje de WhatsApp y el aviso por mail.
export type OrderSummary = Pick<
  Order,
  'orderNumber' | 'items' | 'customer' | 'totalAmount' | 'notes'
>;

export interface Settings {
  whatsappNumber: string;
  instagramUrl: string;
  bannerText: string;
  heroImages: string[];
  heroTitle: string;
  heroSubtitle: string;
  heroDescription: string;
  footerTitle: string;
  footerSubtitle: string;
  footerDescription: string;
}
