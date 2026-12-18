import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Caché de páginas en los archivos fijos del worker: sin R2 ni KV. Sirve lo que
// se generó al compilar y no revalida; las fichas de los autos (`revalidate = 60`)
// se arman en cada visita. Si hace falta revalidar, pasar a r2-incremental-cache.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
