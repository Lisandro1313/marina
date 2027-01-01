// Carga productos de ejemplo para desarrollo. Los precios son inventados.
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bikimar';
const photo = (name) => `/marina/WhatsApp Image 2025-12-13 at 12.00.${name}.jpeg`;

const products = [
  ['Alas doradas', 48000, 'bikini', 'Triángulo', ['Negro', 'Dorado'], ['50 AM (22)'],
    'Triángulo negro con alas de lentejuelas doradas y cristales facetados.'],
  ['Caracola', 52000, 'bikini', 'Triángulo', ['Marrón', 'Crema'], ['50 AM (1)', '50 AM (18)', '50 AM (2)'],
    'Corpiño marrón con ribete crema, bordado con caracoles, estrellas de mar y turquesas.'],
  ['Coral', 46000, 'bikini', 'Triángulo', ['Negro', 'Rojo'], ['49 AM (8)', '49 AM (7)'],
    'Serpiente coral bordada sobre negro, con perlas y piedras rojas.'],
  ['Abanico', 50000, 'bikini', 'Triángulo', ['Celeste', 'Rojo'], ['50 AM (3)', '50 AM (4)', '50 AM (6)'],
    'Abanicos en rojo y dorado sobre lycra celeste, con ribete marrón.'],
  ['Mirada', 47000, 'bikini', 'Triángulo', ['Rojo', 'Negro'], ['46 AM (1)'],
    'Ojos bordados con canutillos negros sobre rojo.'],
  ['Arrecife', 49000, 'bikini', 'Triángulo', ['Negro', 'Verde'], ['50 AM (20)', '49 AM', '48 AM'],
    'Ramas de coral en hilo dorado, con cristales de colores.'],
  ['Jardín', 45000, 'bikini', 'Triángulo', ['Negro', 'Rosa'], ['49 AM (3)', '49 AM (4)'],
    'Flores de tela y hojas plateadas aplicadas a mano.'],
  ['Monte', 51000, 'tankini', 'Tiro alto', ['Verde', 'Marrón'], ['50 AM (21)'],
    'Top en dos tonos con bombacha de tiro alto.'],
];

const productSchema = new mongoose.Schema({}, { strict: false, timestamps: true });
const Product = mongoose.model('Product', productSchema);

async function main() {
  await mongoose.connect(MONGODB_URI);
  if (await Product.countDocuments()) {
    throw new Error('La base ya tiene productos. No se cambió nada.');
  }

  await Product.insertMany(
    products.map(([name, price, category, style, colors, photos, description], order) => ({
      name,
      price,
      category,
      style,
      colors,
      images: photos.map(photo),
      description,
      sizes: ['S', 'M', 'L', 'XL'],
      stock: 1,
      active: true,
      order,
    }))
  );
  console.log(`${products.length} productos de ejemplo cargados`);
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
