import { defineConfig, Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import type { IncomingMessage, ServerResponse } from 'http'
import { fetchKegmCategory, formatKegmLastUpdate } from './server/kegm'

function kegmApiPlugin(): Plugin {
  return {
    name: 'kegm-api-plugin',
    configureServer(server) {
      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        const url = req.url || '';

        // API 1: fetchAllShipData
        if (url.startsWith('/api/fetchAllShipData')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          try {
            const [kgPlanli, kgHazir, gkPlanli, gkHazir] = await Promise.all([
              fetchKegmCategory("NS", "YP"),
              fetchKegmCategory("NS", "YG"),
              fetchKegmCategory("SN", "YP"),
              fetchKegmCategory("SN", "YG")
            ]);

            const responsePayload = {
              lastUpdate: formatKegmLastUpdate(),
              detailedData: {
                "Kuzey-Güney_Planlı": kgPlanli,
                "Kuzey-Güney_Hazır": kgHazir,
                "Güney-Kuzey_Planlı": gkPlanli,
                "Güney-Kuzey_Hazır": gkHazir
              }
            };

            res.end(JSON.stringify(responsePayload));
            return;
          } catch (error) {
            res.statusCode = 502;
            res.end(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }));
            return;
          }
        }

        // API 2: /api/list (Pilotlu gemiler sıralaması)
        if (url.startsWith('/api/list')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          try {
            const [kgPlanli, gkPlanli] = await Promise.all([
              fetchKegmCategory("NS", "YP"),
              fetchKegmCategory("SN", "YP")
            ]);

            const responsePayload = {
              lastUpdate: new Date().toISOString(),
              kuzeyden: kgPlanli,
              guneyden: gkPlanli
            };

            res.end(JSON.stringify(responsePayload));
            return;
          } catch (error) {
            res.statusCode = 502;
            res.end(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }));
            return;
          }
        }

        next();
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), kegmApiPlugin()],
  server: {
    port: 3000,
    open: false
  }
})
