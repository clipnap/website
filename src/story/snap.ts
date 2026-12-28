/** Which way and how hard one wheel or trackpad event scrolled, and when. */
export type Push = { at: number; size: number };

/** A trackpad keeps sending ever smaller pushes after the fingers have left it. Only a push after a pause or a harder one is a new scroll. */
export const isNew = (push: Push, last: Push) => push.size >= 4 && (push.at - last.at > 130 || push.size > last.size * 1.3 + 4);

/** The nearest stop in a direction, or undefined when there is none. Two pixels away still counts as being there. */
export const nextStop = (y: number, stops: number[], down: boolean) =>
  down ? stops.find((stop) => stop > y + 2) : stops.findLast((stop) => stop < y - 2);
