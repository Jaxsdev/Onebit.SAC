import { cubitBody, cubitEyes, cubitFeet, type Color, type ModelFace } from './cubit-model';
import { project, rotate, type Point, type View } from './scene-geometry';

function triangle(
  a: Point, b: Point, c: Point, fill: Color,
  image: ImageData, depth: Float32Array,
) {
  const [ax, ay, az] = a, [bx, by, bz] = b, [cx, cy, cz] = c;
  const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  if (!area) return;
  const { width, height, data } = image;
  const x0 = Math.max(0, Math.floor(Math.min(ax,bx,cx)));
  const x1 = Math.min(width - 1, Math.ceil(Math.max(ax,bx,cx)));
  const y0 = Math.max(0, Math.floor(Math.min(ay,by,cy)));
  const y1 = Math.min(height - 1, Math.ceil(Math.max(ay,by,cy)));

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const u = ((bx - x - .5) * (cy - y - .5) - (by - y - .5) * (cx - x - .5)) / area;
      const v = ((cx - x - .5) * (ay - y - .5) - (cy - y - .5) * (ax - x - .5)) / area;
      const w = 1 - u - v;
      if (u < -.001 || v < -.001 || w < -.001) continue;
      const z = u * az + v * bz + w * cz;
      const index = y * width + x;
      if (z <= depth[index]) continue;
      depth[index] = z;
      data[index * 4] = fill[0];
      data[index * 4 + 1] = fill[1];
      data[index * 4 + 2] = fill[2];
      data[index * 4 + 3] = 255;
    }
  }
}

type CubitPose = { stride?: number; wave?: number };
const ORIGIN: Point = [0,0,0];

export function createCubitRenderer() {
  const layer = document.createElement('canvas');
  const context = layer.getContext('2d');
  if (!context) return () => {};
  const ctx = context;
  let image: ImageData | undefined;
  let depth: Float32Array;

  return (target: CanvasRenderingContext2D, view: View, time: number, animated: boolean, pose: CubitPose = {}) => {
    const factor = Math.min(1, 272 / view.width);
    const width = Math.max(1, Math.round(view.width * factor));
    const height = Math.max(1, Math.round(view.height * factor));
    if (!image || layer.width !== width || layer.height !== height) {
      layer.width = width;
      layer.height = height;
      image = ctx.createImageData(width, height);
      depth = new Float32Array(width * height);
    }
    image.data.fill(0);
    depth.fill(-Infinity);
    const camera = { ...view, width, height, scale: view.scale * factor };
    const blink = animated ? 1 - Math.max(0, 1 - Math.abs(time % 6.8 - 6.42) / .13) * .87 : 1;
    const rise = pose.stride === undefined ? (animated ? Math.sin(time * 1.7) * .035 : 0) : Math.abs(Math.sin(pose.stride)) * .062;

    function paint(face: ModelFace, offset: Point = ORIGIN) {
      if (rotate(face.normal, camera)[2] <= 0) return;
      const projected = face.vertices.map(([x, y, z]) => project([x + offset[0], y + rise + offset[1], z + offset[2]], camera));
      for (let i = 1; i < projected.length - 1; i++) {
        triangle(projected[0], projected[i], projected[i + 1], face.color, image!, depth);
      }
    }

    cubitBody.forEach((face) => paint(face));
    cubitEyes(blink).forEach((face) => paint(face));
    for (const foot of cubitFeet) {
      const step = pose.stride === undefined ? 0 : Math.sin(pose.stride) * foot.diagonal;
      const wave = foot.greeting ? pose.wave || 0 : 0;
      const offset: Point = [wave * -.47, Math.max(0,step) * .24 + wave * .75, step * .28 + wave * .93];
      foot.faces.forEach((face) => paint(face, offset));
    }
    ctx.putImageData(image, 0, 0);
    target.save();
    target.imageSmoothingEnabled = false;
    target.drawImage(layer, 0, 0, view.width, view.height);
    target.restore();
  };
}
