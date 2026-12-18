const stance = .58;
export const stride = .85;

export function stepFoot(distance, offset, blend, out) {
  const cycle = distance / stride + offset;
  const phase = cycle - Math.floor(cycle);
  const u = Math.max(0, (phase - stance) / (1 - stance));
  const planted = stride * stance;
  const swing = u * u * (3 - 2 * u);
  out[1] = .113 + Math.sin(Math.PI * u) ** 2 * .162 * blend;
  out[2] = (phase < stance ? planted / 2 - stride * phase : planted * (swing - .5)) * blend;
}

export function hinge(start, end, pole, upper, lower, joint, tip) {
  const dx = end[0] - start[0], dy = end[1] - start[1], dz = end[2] - start[2];
  const length = Math.hypot(dx, dy, dz);
  if (length < 1e-5) return;
  const ux = dx / length, uy = dy / length, uz = dz / length;
  const reach = Math.min(upper + lower - .001, Math.max(Math.abs(upper - lower) + .001, length));
  const along = (upper ** 2 - lower ** 2 + reach ** 2) / (2 * reach);
  const bend = Math.sqrt(Math.max(0, upper ** 2 - along ** 2));
  const ax = pole[0] - start[0], ay = pole[1] - start[1], az = pole[2] - start[2];
  const projection = ux * ax + uy * ay + uz * az;
  let bx = ax - ux * projection, by = ay - uy * projection, bz = az - uz * projection;
  if (bx * bx + by * by + bz * bz < 1e-8) {
    bx = 0; by = -uz; bz = uy;
    if (by === 0 && bz === 0) by = 1;
  }
  const scale = bend / Math.hypot(bx, by, bz);
  joint[0] = start[0] + ux * along + bx * scale;
  joint[1] = start[1] + uy * along + by * scale;
  joint[2] = start[2] + uz * along + bz * scale;
  tip[0] = start[0] + ux * reach;
  tip[1] = start[1] + uy * reach;
  tip[2] = start[2] + uz * reach;
}
