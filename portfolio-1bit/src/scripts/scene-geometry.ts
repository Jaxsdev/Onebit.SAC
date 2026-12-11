export type Point = [number, number, number];
export type View = { yaw: number; pitch: number; width: number; height: number; scale: number };

export function rotate([x, y, z]: Point, { yaw, pitch }: View): Point {
  const depth = -x * Math.sin(yaw) + z * Math.cos(yaw);
  return [
    x * Math.cos(yaw) + z * Math.sin(yaw),
    y * Math.cos(pitch) - depth * Math.sin(pitch),
    y * Math.sin(pitch) + depth * Math.cos(pitch),
  ];
}

export function project(point: Point, view: View): Point {
  const [x, y, z] = rotate(point, view);
  const perspective = 1 + z * .025;
  return [
    Math.round(view.width * .5 + x * view.scale * perspective),
    Math.round(view.height * .47 - y * view.scale * perspective),
    z,
  ];
}
