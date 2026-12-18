import { Box3, MathUtils, Ray, Vector3 } from 'three';

const { clamp, lerp } = MathUtils;
export const defaultZoom = .45;
export const clampZoom = level => clamp(level, 0, 1);

export function zoomRange(level, close, normal, wide) {
  return level < defaultZoom ? lerp(close, normal, level / defaultZoom)
    : lerp(normal, wide, (level - defaultZoom) / (1 - defaultZoom));
}

export function cameraBox({ x, z, width, depth, height, bottom = 0 }) {
  const padding = .23;
  return new Box3(
    new Vector3(x - width / 2 - padding, bottom - padding, z - depth / 2 - padding),
    new Vector3(x + width / 2 + padding, bottom + height + padding, z + depth / 2 + padding),
  );
}

export function cameraArm(boxes) {
  const ray = new Ray();
  const hit = new Vector3();
  return (origin, end, result) => {
    ray.origin.copy(origin);
    ray.direction.subVectors(end, origin);
    const length = ray.direction.length();
    if (length === 0) return result.copy(end);
    ray.direction.divideScalar(length);
    let limit = length;
    for (const box of boxes) {
      if (box.containsPoint(origin) || !ray.intersectBox(box, hit)) continue;
      limit = Math.min(limit, Math.max(.04, origin.distanceTo(hit) - .12));
    }
    return ray.at(limit, result);
  };
}
