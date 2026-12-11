import type { Point } from './scene-geometry';

export type Color = [number, number, number];
type Material = { front: Color; side: Color; shade: Color; back?: Color; top: Color; bottom: Color; bevel: Color };
export type ModelFace = { vertices: Point[]; normal: Point; color: Color };

const charcoal: Material = {
  front: [38, 34, 36], side: [32, 29, 31], shade: [22, 20, 22],
  top: [60, 55, 57], bottom: [18, 16, 16], bevel: [71, 65, 67],
};
const joint: Material = {
  front: [26, 23, 25], side: [34, 30, 33], shade: [21, 19, 21],
  top: [52, 48, 50], bottom: [17, 16, 17], bevel: [58, 54, 57],
};
const orange: Material = {
  front: [255, 151, 38], side: [211, 92, 7], shade: [166, 61, 3],
  top: [255, 173, 66], bottom: [124, 44, 3], bevel: [253, 154, 43],
};
const footOrange: Material = {
  front: [221, 101, 12], side: [166, 63, 3], shade: [130, 47, 2],
  top: [252, 140, 30], bottom: [144, 49, 2], bevel: [239, 119, 21],
};
const eyeColors: Material = {
  ...orange, front: [255, 163, 49], top: [255, 185, 77],
};

function surface(vertices: Point[], normal: Point, color: Color): ModelFace {
  return { vertices, normal, color };
}

function box([x, y, z]: Point, [w, h, d]: Point, m: Material, bevel = 0): ModelFace[] {
  const a = w / 2, b = h / 2, c = d / 2;
  const cut = Math.min(bevel, a / 2, b / 2, c / 2);
  const faces: ModelFace[] = [];
  if (cut === 0) {
    const at = (dx: number, dy: number, dz: number): Point => [x + dx * a, y + dy * b, z + dz * c];
    return [
      surface([at(-1,-1,1),at(1,-1,1),at(1,1,1),at(-1,1,1)], [0,0,1], m.front),
      surface([at(1,-1,-1),at(-1,-1,-1),at(-1,1,-1),at(1,1,-1)], [0,0,-1], m.back ?? m.shade),
      surface([at(1,-1,1),at(1,-1,-1),at(1,1,-1),at(1,1,1)], [1,0,0], m.side),
      surface([at(-1,-1,-1),at(-1,-1,1),at(-1,1,1),at(-1,1,-1)], [-1,0,0], m.shade),
      surface([at(-1,1,1),at(1,1,1),at(1,1,-1),at(-1,1,-1)], [0,1,0], m.top),
      surface([at(-1,-1,-1),at(1,-1,-1),at(1,-1,1),at(-1,-1,1)], [0,-1,0], m.bottom),
    ];
  }
  function ring(height: number, inset: number) {
    const hw = a - inset, hd = c - inset;
    const points = [
      [-hw + cut, hd], [hw - cut, hd], [hw, hd - cut], [hw, -hd + cut],
      [hw - cut, -hd], [-hw + cut, -hd], [-hw, -hd + cut], [-hw, hd - cut],
    ];
    return points.map(([px,pz]): Point => [x + px, y + height, z + pz]);
  }
  const top = ring(b, cut), bottom = ring(-b, cut);
  const high = ring(b - cut, 0), low = ring(-b + cut, 0);
  const normals: Point[] = [[0,0,1],[1,0,1],[1,0,0],[1,0,-1],[0,0,-1],[-1,0,-1],[-1,0,0],[-1,0,1]];
  const side = [m.front, m.bevel, m.side, m.shade, m.back ?? m.shade, m.shade, m.shade, m.side];
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    const [nx, , nz] = normals[i];
    faces.push(
      surface([low[i],low[j],high[j],high[i]], normals[i], side[i]),
      surface([high[i],high[j],top[j],top[i]], [nx,1,nz], m.bevel),
      surface([bottom[i],bottom[j],low[j],low[i]], [nx,-1,nz], m.bottom),
    );
  }
  faces.push(surface(top, [0,1,0], m.top), surface(bottom, [0,-1,0], m.bottom));
  return faces;
}

// Front reference: 200 px wide, ~160 px high for the body,
// ~42 px for each foot, and ~30 × 56 px for each eye.
export const cubitBody: ModelFace[] = [
  ...box([0,0,0], [4,3.18,3.92], charcoal, .07),
  ...box([0,-.91,-2.14], [.92,.86,.55], joint, .025),
  ...box([0,-.55,-2.64], [.74,.61,.78], joint, .022),
  ...box([0,.015,-3.27], [.83,.71,.78], orange, .045),
  ...box([0,-.595,-3.27], [.83,.51,.78], { ...orange, back: joint.shade, bottom: joint.bottom }),
];

for (const side of [-1, 1]) {
  const x = side * 1.44;
  cubitBody.push(
    ...box([x,1.99,1.12], [.83,.80,.80], joint, .043),
    ...box([x,2.12,.60], [.76,.88,.61], joint, .042),
    ...box([x,1.89,1.522], [.59,.51,.038], orange, .012),
  );
}

export const cubitFeet = [-1, 1].flatMap((side) => [-1, 1].map((end) => {
  const x = side * 1.22, z = end * 1.22;
  return {
    diagonal: side * end,
    greeting: side === -1 && end === 1,
    faces: [
      ...box([x,-1.77,z], [.84,.41,.79], joint, .026),
      ...box([x,-2.04,z], [.83,.48,.80], footOrange, .027),
    ],
  };
}));

export function cubitEyes(open: number): ModelFace[] {
  return [-.87, .87].flatMap((x) => box([x,-.035,2.007], [.59,1.11 * open,.102], eyeColors, .016));
}
