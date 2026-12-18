// Entrada del worker en Cloudflare (D-086). Usa el worker que genera OpenNext
// (`.open-next/worker.js`, existe después de `opennextjs-cloudflare build`) y le
// suma la tarea diaria del CRM, que antes hacía el cron de Vercel.
// Fuera de tsconfig y de eslint: el import no existe hasta compilar.
import openNextWorker from "./.open-next/worker.js";

type Env = { CRON_SECRET?: string } & Record<string, unknown>;
type Ctx = { waitUntil(promise: Promise<unknown>): void };

export default {
  fetch(request: Request, env: Env, ctx: Ctx) {
    return openNextWorker.fetch(request, env, ctx);
  },

  // Cron Trigger "0 3 * * *" (wrangler.jsonc). Llama a la misma ruta que llamaba
  // Vercel, con el mismo Bearer: la ruta valida CRON_SECRET y no cambia.
  async scheduled(_controller: unknown, env: Env, ctx: Ctx) {
    if (!env.CRON_SECRET) {
      console.error(JSON.stringify({ event: "crm.cron.trigger.error", error: "CRON_SECRET no configurado" }));
      return;
    }
    const request = new Request("https://worker.internal/api/crm/cron/reschedule", {
      method: "GET",
      headers: { authorization: `Bearer ${env.CRON_SECRET}` },
    });
    const response: Response = await openNextWorker.fetch(request, env, ctx);
    if (!response.ok) {
      console.error(JSON.stringify({ event: "crm.cron.trigger.error", status: response.status }));
    }
  },
};
