export const paperStripCount = 14;
export const paperTurnDuration = 470;
export const paperPerspective = 3200;

const pi = Math.PI;

// Progress, spine rotation, curled width, diagonal, and cylinder radius.
const poses = [
  [0, 0, 0, .45, .10],
  [.17, .06, .19, .43, .095],
  [.37, .42, .47, .39, .11],
  [.55, 1.55, .56, .28, .12],
  [.75, 2.85, .21, .18, .095],
  [.94, pi + .018, .025, .12, .10],
  [1, pi, 0, .12, .10],
];

function turnPose(progress) {
  if (progress <= 0) return poses[0].slice(1);
  const next = poses.findIndex(pose => pose[0] >= progress);
  if (next < 0) return poses.at(-1).slice(1);
  const from = poses[next - 1];
  const to = poses[next];
  const fraction = (progress - from[0]) / (to[0] - from[0]);
  // Smooth the intervals without coming to a stop at each intermediate pose.
  const before = poses[next - 2] || from;
  const after = poses[next + 1] || to;
  const length = to[0] - from[0];
  const t2 = fraction * fraction;
  const t3 = t2 * fraction;
  return from.slice(1).map((value, index) => {
    const i = index + 1;
    const startSlope = before === from ? 0 : (to[i] - before[i]) / (to[0] - before[0]);
    const endSlope = after === to ? 0 : (after[i] - from[i]) / (after[0] - from[0]);
    return (2 * t3 - 3 * t2 + 1) * value + (t3 - 2 * t2 + fraction) * startSlope * length
      + (-2 * t3 + 3 * t2) * to[i] + (t3 - t2) * endSlope * length;
  });
}

function clipEdge(points, nx, ny, edge, side) {
  const clipped = [];
  for (let i = 0; i < points.length; i++) {
    const from = points[i];
    const to = points[(i + 1) % points.length];
    const a = side * (nx * from[0] + ny * from[1] - edge);
    const b = side * (nx * to[0] + ny * to[1] - edge);
    if (a >= 0) clipped.push(from);
    if ((a < 0 && b > 0) || (a > 0 && b < 0)) {
      const t = a / (a - b);
      clipped.push([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]);
    }
  }
  return clipped;
}

export function paperCurlFrame(width, height, progress, compact = false, { flex = 1, stripCount = paperStripCount } = {}) {
  const [turn, reach, diagonal, radiusRatio] = turnPose(progress);
  const nx = Math.cos(diagonal * flex);
  const ny = Math.sin(diagonal * flex);
  const end = width * nx + height * ny;
  // The entire bound edge stays on the spine, even during the diagonal curl.
  const fold = compact ? end : Math.max(height * ny, end - Math.max(0, reach) * width * flex);
  const radius = radiusRatio * width;
  const curlStrips = stripCount - 2;
  const arcEnd = Math.min(end, fold + pi * radius);
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const rectangle = [[0, 0], [width, 0], [width, height], [0, height]];
  const bands = [0, fold];
  for (let i = 1; i <= curlStrips; i++) bands.push(fold + (arcEnd - fold) * i / curlStrips);
  bands.push(end);

  function surface(u) {
    const lift = u - fold;
    if (lift <= 0) return [u, 0];
    const angle = Math.min(pi, lift / radius);
    return [fold + radius * Math.sin(angle) - Math.max(0, lift - pi * radius), radius * (1 - Math.cos(angle))];
  }

  const rotate = (x, y, z) => [cos * x - sin * z, y, sin * x + cos * z];
  const strips = [];
  for (let i = 0; i < stripCount; i++) {
    const start = bands[i];
    const finish = bands[i + 1];
    if (finish - start < .001) continue;

    const polygon = clipEdge(clipEdge(rectangle, nx, ny, start - .55, 1), nx, ny, finish + .55, -1);
    if (polygon.length < 3) continue;
    // Adjacent planes share their boundary in 3D. Only the paint clips overlap to cover antialias seams.
    const [u0, z0] = surface(start);
    const [u1, z1] = surface(finish);
    const axis = (u1 - u0) / (finish - start);
    const rise = (z1 - z0) / (finish - start);
    const shift = u0 - axis * start;
    const heightOffset = z0 - rise * start;
    const x = rotate(1 + (axis - 1) * nx * nx, (axis - 1) * nx * ny, rise * nx);
    const y = rotate((axis - 1) * nx * ny, 1 + (axis - 1) * ny * ny, rise * ny);
    const position = rotate(shift * nx, shift * ny, heightOffset);
    const normal = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    const facing = normal[2] * (paperPerspective - position[2]) - normal[0] * position[0] + normal[1] * (height / 2 - position[1]);
    const back = facing < 0;
    const light = (back ? -1 : 1) * (normal[2] * .64 - normal[0] * .68 - normal[1] * .36);
    const shade = Math.min(.22, Math.max(0, (.66 - light) * .32));

    const shadow = polygon.map(([px, py]) => {
      const projectedX = x[0] * px + y[0] * py + position[0];
      const projectedY = x[1] * px + y[1] * py + position[1];
      const z = Math.max(0, x[2] * px + y[2] * py + position[2]);
      return [projectedX + z * .26, projectedY + z * .13];
    });

    strips.push({ i, polygon, back, shade, shadow, matrix: [...x, 0, ...y, 0, ...normal, 0, ...position, 1] });
  }
  return { strips, shadowOpacity: Math.sin(progress * pi) * .15 };
}
