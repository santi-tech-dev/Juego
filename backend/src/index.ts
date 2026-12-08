import 'dotenv/config';
import { createApp } from './app';
import { seedDatabase } from './database/seed';
import { getDataStore } from './database/store';

const PORT = Number(process.env.PORT || 4000);
const HOST = '0.0.0.0';

async function bootstrap() {
  getDataStore();
  await seedDatabase();

  const app = createApp();
  const server = app.listen(PORT, HOST, () => {
    console.log(`[Server] Operación Forense escuchando en http://${HOST}:${PORT}`);
  });

  const shutdown = () => {
    console.log('[Server] Cerrando conexiones...');
    server.close();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  console.error('[Bootstrap] Error fatal al iniciar:', err);
  process.exit(1);
});
