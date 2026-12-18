import { paperCurlFrame, paperPerspective, paperTurnDuration } from './notebookCurl.js';

// The first written page is printed on the inside of the cover.
export const openingLeaves = 1;

export function turnedLeaves(index) {
  return index < 0 ? 0 : openingLeaves + index;
}

export function createBookTurn(from, to) {
  const first = Math.min(turnedLeaves(from), turnedLeaves(to));
  const end = Math.max(turnedLeaves(from), turnedLeaves(to));
  const leaves = [];
  let start = 0;
  for (let index = first; index < end; index++) {
    const duration = index === 0 ? 740 : paperTurnDuration + (index % 3) * 22;
    leaves.push({ index, start, duration });
    start += index === 0 ? 300 : 170;
  }
  return {
    leaves,
    duration: leaves.length ? Math.max(...leaves.map(leaf => leaf.start + leaf.duration)) : 0,
    forward: to > from,
    first,
  };
}

export function bookTurnFrame(schedule, elapsed, total) {
  const time = schedule.forward ? elapsed : schedule.duration - elapsed;
  return Array.from({ length: total }, (_, index) => {
    if (index < schedule.first) return 1;
    const leaf = schedule.leaves[index - schedule.first];
    if (!leaf) return 0;
    return Math.max(0, Math.min(1, (time - leaf.start) / leaf.duration));
  });
}

// As the cover lands to the left, move the single common binding toward center.
export function bindingOffset(coverProgress, width = 550, height = 600) {
  if (coverProgress === 0 || !width) return -50;
  if (coverProgress === 1) return 0;
  const { strips } = paperCurlFrame(width, height, coverProgress, false, { flex: .3, stripCount: 10 });
  let left = 0;
  let right = width;
  for (const { matrix, polygon } of strips) {
    for (const [x, y] of polygon) {
      const projectedX = matrix[0] * x + matrix[4] * y + matrix[12];
      const depth = matrix[2] * x + matrix[6] * y + matrix[14];
      const screenX = projectedX * paperPerspective / (paperPerspective - depth);
      left = Math.min(left, screenX);
      right = Math.max(right, screenX);
    }
  }
  return -(left + right) / (2 * width) * 100;
}
