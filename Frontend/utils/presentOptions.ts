// Deterministic option shuffling — mirrors Backend/src/utils/options.ts exactly.
// Same seed algorithm ensures the correct label is stable across all platforms.

const LABELS = ['A', 'B', 'C', 'D'];

interface RawOpt {
  value: unknown;
  is_correct?: boolean;
  explanation?: string;
}

export interface PresentedOptions {
  options: { label: string; value: string }[];
  correctLabel: string;
}

function seedFrom(id: string): number {
  let h = 5381;
  for (let i = 0; i < id.length; i++) h = ((h << 5) + h + id.charCodeAt(i)) >>> 0;
  return h || 1;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function presentOptions(templateId: string, raw: RawOpt[]): PresentedOptions {
  const rng = mulberry32(seedFrom(templateId));
  const idx = raw.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const options: { label: string; value: string }[] = [];
  let correctLabel = '';
  idx.forEach((origIndex, pos) => {
    const o = raw[origIndex];
    const label = LABELS[pos];
    options.push({ label, value: String(o.value) });
    if (o.is_correct) correctLabel = label;
  });
  return { options, correctLabel };
}
