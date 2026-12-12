import { createServer } from 'vite';

export type ModulLader = (pfad: string) => Promise<Record<string, unknown>>;

/**
 * Startet Vite ohne Browser und lädt damit Module aus src/. So funktionieren dort
 * `import.meta.glob`, JSON-Importe und TSX genau wie im Spiel.
 */
export async function mitVite<T>(arbeit: (lade: ModulLader) => Promise<T>): Promise<T> {
  const server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
    logLevel: 'error',
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  try {
    return await arbeit((pfad) => server.ssrLoadModule(pfad));
  } finally {
    await server.close();
  }
}
