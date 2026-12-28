/** One word or silence of someone telling an idea to the camera. `out` marks what the edit takes away. */
export type Said = { text: string; seconds: number; out?: 'filler' | 'pause' };

// What slips out, and after which word of the idea.
const slips: [after: number, slip: Said][] = [
  [1, { text: 'um,', seconds: 0.7, out: 'filler' }],
  [5, { text: '1.4 s', seconds: 1.4, out: 'pause' }],
  [9, { text: 'like,', seconds: 0.7, out: 'filler' }],
  [13, { text: 'you know,', seconds: 0.7, out: 'filler' }],
  [16, { text: '1.1 s', seconds: 1.1, out: 'pause' }],
];

export function speech(text: string): Said[] {
  const words = text.split(' ');
  return words.flatMap((word, index) => {
    const slip = index < words.length - 1 && slips.find(([after]) => after === index);
    const said: Said = { text: word, seconds: 0.36 };
    return slip ? [said, slip[1]] : [said];
  });
}

export const lasts = (said: Said[]) => said.reduce((sum, { seconds }) => sum + seconds, 0).toFixed(1);

/** The words on screen while word `at` is spoken: three at a time, without the silences. The last one is being said. */
export const caption = (said: Said[], at: number) =>
  said
    .slice(at - (at % 3), at + 1)
    .filter(({ out }) => out !== 'pause')
    .map(({ text }) => text);

export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/** Minutes since midnight as people say it: 1170 is 7:30 PM. */
export const hour = (minutes: number) => {
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60) % 12 || 12}${rest ? `:${String(rest).padStart(2, '0')}` : ''} ${minutes < 720 ? 'AM' : 'PM'}`;
};
