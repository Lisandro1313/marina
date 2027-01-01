import mongoose from 'mongoose';

// El módulo se vuelve a evaluar con cada recarga en desarrollo: la conexión
// se guarda en globalThis para no abrir una nueva cada vez.
const globalForMongoose = globalThis as unknown as {
  mongooseConnection?: Promise<typeof mongoose>;
};

export default async function dbConnect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Falta la variable de entorno MONGODB_URI');
  }

  globalForMongoose.mongooseConnection ??= mongoose.connect(uri, {
    bufferCommands: false,
    serverSelectionTimeoutMS: 5000,
  });

  try {
    return await globalForMongoose.mongooseConnection;
  } catch (error) {
    // Si no se borra, un corte momentáneo deja el error guardado para siempre.
    globalForMongoose.mongooseConnection = undefined;
    throw error;
  }
}
