import { beantworte, upstashAblage } from './_spielstand.js';

// Vercel-Funktion. Die Logik steht in _spielstand.ts.
const ablage = upstashAblage(process.env);

export function GET(anfrage: Request): Promise<Response> {
  return beantworte(anfrage, ablage);
}

export function PUT(anfrage: Request): Promise<Response> {
  return beantworte(anfrage, ablage);
}
