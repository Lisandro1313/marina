// Crea la cuenta de administración o le cambia la contraseña.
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

async function main() {
  if (!MONGODB_URI) throw new Error('Falta MONGODB_URI');
  if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
    throw new Error('Definí ADMIN_PASSWORD con 12 caracteres o más');
  }

  await mongoose.connect(MONGODB_URI);
  const email = ADMIN_LOGIN.trim().toLowerCase();
  const password = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await User.updateOne({ email }, { email, password, name: 'Administración', role: 'admin' }, { upsert: true });
  console.log(`Cuenta lista: ${email}`);
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
