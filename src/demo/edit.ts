/** One word or silence of the demo clip. Times are milliseconds. */
export type Token = { text: string; kind: 'word' | 'filler' | 'pause'; ms: number };

export const tokens: Token[] = [
  { text: 'Um,', kind: 'filler', ms: 520 },
  { text: '', kind: 'pause', ms: 1100 },
  { text: 'you', kind: 'word', ms: 260 },
  { text: 'film.', kind: 'word', ms: 620 },
  { text: '', kind: 'pause', ms: 1900 },
  { text: 'Clipnap,', kind: 'word', ms: 700 },
  { text: 'uh,', kind: 'filler', ms: 560 },
  { text: 'cuts', kind: 'word', ms: 380 },
  { text: 'it,', kind: 'word', ms: 300 },
  { text: '', kind: 'pause', ms: 900 },
  { text: 'captions', kind: 'word', ms: 640 },
  { text: 'it', kind: 'word', ms: 220 },
  { text: 'and,', kind: 'word', ms: 300 },
  { text: 'you know,', kind: 'filler', ms: 760 },
  { text: 'posts', kind: 'word', ms: 440 },
  { text: 'it.', kind: 'word', ms: 380 },
];

export type Edit = { pauses: boolean; fillers: boolean; byHand: number[] };

export type Piece = Token & { id: number; from: number; to: number; take: number };

/** What is left after the edit, placed one after the other. `take` counts the cuts before a piece. */
export function pieces(all: Token[], edit: Edit): Piece[] {
  const left: Piece[] = [];
  all.forEach((token, id) => {
    if (edit.byHand.includes(id)) return;
    if (token.kind === 'pause' && edit.pauses) return;
    if (token.kind === 'filler' && edit.fillers) return;
    const before = left.at(-1);
    const from = before?.to ?? 0;
    const take = before ? before.take + (before.id === id - 1 ? 0 : 1) : 0;
    left.push({ ...token, id, from, to: from + token.ms, take });
  });
  return left;
}

/** Words as they read once their neighbours are gone: a capital first, no comma left over from a cut filler. */
export function written(all: Token[], left: Piece[]): Map<number, string> {
  const kept = new Set(left.map((piece) => piece.id));
  const words = new Map<number, string>();
  for (const { id, kind, text } of left) {
    if (kind === 'pause') continue;
    let word = words.size === 0 ? text[0].toUpperCase() + text.slice(1) : text;
    if (kind === 'word' && all[id + 1]?.kind === 'filler' && !kept.has(id + 1)) word = word.replace(/,$/, '');
    words.set(id, word);
  }
  return words;
}

export const length = (left: Piece[]) => left.at(-1)?.to ?? 0;

export const seconds = (ms: number) => (ms / 1000).toFixed(1);
