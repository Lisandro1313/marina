// Crea la cuenta de administración o le cambia la contraseña.
// Con --delete <email> borra otra cuenta de administración.
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const { MONGODB_URI, ADMIN_PASSWORD, ADMIN_LOGIN = 'admin@bikimar.com' } = process.env;

const userSchema = new mongoose.Schema({
  email: String,
  password: String,
  name: String,
  role: String,
});
const User = mongoose.model('User', userSchema);

const normalize = (email) => email.trim().toLowerCase();

async function saveAdmin(email) {
  if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
    throw new Error('Definí ADMIN_PASSWORD con 12 caracteres o más');
  }
  const password = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await User.updateOne(
    { email },
    { email, password, name: 'Administración', role: 'admin' },
    { upsert: true }
  );
  // Libera la cuenta si alguien la dejó bloqueada con intentos fallidos.
  await mongoose.connection.collection('loginattempts').deleteMany({});
  console.log(`Cuenta lista: ${email}`);

  const others = await User.find({ role: 'admin', email: { $ne: email } });
  if (others.length === 0) return;
  console.warn('\nATENCIÓN: hay otras cuentas con acceso al panel. Si no las usás, borralas:');
  for (const other of others) {
    console.warn(`  node scripts/create-admin.mjs --delete ${other.email}`);
  }
}

async function deleteAdmin(email) {
  const admin = await User.findOne({ email, role: 'admin' });
  if (!admin) throw new Error(`No hay una cuenta de administración con el email ${email}`);
  if ((await User.countDocuments({ role: 'admin' })) === 1) {
    throw new Error('Es la única cuenta de administración. Creá otra antes de borrarla.');
  }
  await admin.deleteOne();
  console.log(`Cuenta borrada: ${email}`);
}

async function main() {
  const [option, email] = process.argv.slice(2);
  if (option && (option !== '--delete' || !email)) {
    throw new Error('Uso: node scripts/create-admin.mjs [--delete email]');
  }
  if (!MONGODB_URI) throw new Error('Falta MONGODB_URI');

  await mongoose.connect(MONGODB_URI);
  if (option) await deleteAdmin(normalize(email));
  else await saveAdmin(normalize(ADMIN_LOGIN));
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
