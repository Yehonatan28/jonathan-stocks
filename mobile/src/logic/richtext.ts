export type Segment = { text: string; id?: string };

/** "a [[id|b]] c" -> plain and clickable pieces. */
export function parse(source: string): Segment[] {
  const out: Segment[] = [];
  const re = /\[\[(\w+)\|(.+?)\]\]/g;
  let at = 0;
  for (let m = re.exec(source); m; m = re.exec(source)) {
    if (m.index > at) out.push({ text: source.slice(at, m.index) });
    out.push({ text: m[2], id: m[1] });
    at = re.lastIndex;
  }
  if (at < source.length) out.push({ text: source.slice(at) });
  return out;
}
