// VLAN lists as typed in a form ("10, 20 30-32"); kept apart from ipam.ts so forms can check them
// without loading the IP plan code.

/** Parses "10, 20 30-32" into sorted, distinct VLAN ids; returns null if any part is invalid. */
export function parseVlans(text: string): number[] | null {
  const out = new Set<number>();
  for (const part of text.split(/[\s,;]+/).filter(Boolean)) {
    const range = /^(\d+)-(\d+)$/.exec(part);
    const [lo, hi] = range ? [Number(range[1]), Number(range[2])] : [Number(part), Number(part)];
    if (!Number.isInteger(lo) || !Number.isInteger(hi) || lo < 1 || hi > 4094 || lo > hi || hi - lo > 4093) return null;
    for (let v = lo; v <= hi; v++) out.add(v);
  }
  return out.size > 200 ? null : [...out].sort((a, b) => a - b);
}
