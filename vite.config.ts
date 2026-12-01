import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path'; // 👈 Importamos path para resolver la ruta

/** Serves /api/chat locally during `vite` dev using api/chat.ts and .env.local. */
function localApiPlugin(mode: string): Plugin {
  return {
    name: 'local-api-chat',
    configureServer(server) {
      const env = loadEnv(mode, process.cwd(), '');
      for (const [k, v] of Object.entries(env)) {
        if (!process.env[k]) process.env[k] = v;
      }

      server.middlewares.use('/api/chat', (req, res, next) => {
        if (req.url && req.url !== '/' && req.url !== '') return next();

        const chunks: Buffer[] = [];
        req.on('data', (chunk: Buffer) => chunks.push(chunk));
        req.on('end', async () => {
          let parsedBody: unknown;
          const rawBody = Buffer.concat(chunks).toString('utf8');
          if (rawBody) {
            try {
              parsedBody = JSON.parse(rawBody);
            } catch {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Invalid JSON body' }));
              return;
            }
          }

          const vercelReq = Object.assign(req, { body: parsedBody });
          const vercelRes = {
            setHeader: (name: string, value: string | string[]) => {
              res.setHeader(name, value);
              return vercelRes;
            },
            status: (code: number) => {
              res.statusCode = code;
              return vercelRes;
            },
            json: (data: unknown) => {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(data));
              return vercelRes;
            },
            end: (data?: string) => {
              res.end(data);
              return vercelRes;
            },
          };

          try {
            const mod = await server.ssrLoadModule('/api/chat.ts');
            await mod.default(vercelReq, vercelRes);
          } catch (err) {
            console.error('Local /api/chat error:', err);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Internal server error' }));
          }
        });
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), localApiPlugin(mode)],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'), // 👈 Esto habilita el uso de @/
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    port: 5174,
  },
}));