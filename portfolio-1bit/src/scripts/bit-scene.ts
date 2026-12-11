import { createCubitRenderer } from './cubit-renderer';
import { project, rotate, type Point, type View } from './scene-geometry';

type ScreenPoint = [number, number, number];
type Block = { position: Point; palette: string[]; border: string };
type Face = { points: Point[]; normal: Point; side: number };

const edges: Face[] = [
  { points: [[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]], normal: [0,0,1], side: 0 },
  { points: [[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]], normal: [0,0,-1], side: 0 },
  { points: [[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]], normal: [-1,0,0], side: 1 },
  { points: [[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]], normal: [1,0,0], side: 1 },
  { points: [[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]], normal: [0,1,0], side: 2 },
  { points: [[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]], normal: [0,-1,0], side: 1 },
];

function sculpture(): Block[] {
  const blocks: Block[] = [];
  for (const side of [-1, 1]) {
    for (let row = 0; row < 5; row++) {
      for (let column = 0; column < 5; column++) {
        if (side === 1 && row > 0 && row < 4 && column > 0 && column < 4) continue;
        const lit = (row * 11 + column * 7) % 9 === 0;
        const palette = side === -1
          ? [lit ? '#ff7a50' : '#ff602d', '#a63817', '#ff9c7e']
          : [lit ? '#e8e8ea' : '#c9c9cd', '#66666d', '#f2f2f4'];
        blocks.push({
          position: [side * 2.56 + (column - 2) * .81, (2 - row) * .81, 0],
          palette, border: side === -1 ? '#37150d' : '#222226',
        });
      }
    }
  }
  return blocks;
}

const blocks = sculpture();

function polygon(ctx: CanvasRenderingContext2D, points: ScreenPoint[]) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
}

function drawFloor(ctx: CanvasRenderingContext2D, view: View, height: number) {
  const size = 8;
  for (let i = -size; i <= size; i++) {
    const endPairs: [Point, Point][] = [
      [[i, height, -7], [i, height, 7]],
      [[-size, height, i], [size, height, i]],
    ];
    ctx.strokeStyle = i === 0 ? '#67321f' : '#2a2422';
    for (const [start, end] of endPairs) {
      const a = project(start, view), b = project(end, view);
      ctx.beginPath();
      ctx.moveTo(a[0]+.5, a[1]+.5);
      ctx.lineTo(b[0]+.5, b[1]+.5);
      ctx.stroke();
    }
  }
}

function drawBackdrop(ctx: CanvasRenderingContext2D, view: View, time: number, floorHeight: number) {
  ctx.clearRect(0, 0, view.width, view.height);
  const glow = ctx.createRadialGradient(view.width*.35, view.height*.49, 9, view.width*.39, view.height*.54, view.width*.47);
  glow.addColorStop(0, '#ff5b2824');
  glow.addColorStop(.65, '#ff5b2808');
  glow.addColorStop(1, '#ff5b2800');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, view.width, view.height);
  drawFloor(ctx, view, floorHeight);

  for (let i = 0; i < 24; i++) {
    const x = ((i * 37 + 19) % 97) / 97 * view.width;
    const y = ((i * 71 + 4) % 89) / 89 * view.height;
    ctx.globalAlpha = .13 + .24 * (1 + Math.sin(i * .75 + time * 1.1)) / 2;
    ctx.fillStyle = i % 3 === 0 ? '#ff602d' : '#bcbcc0';
    ctx.fillRect(Math.round(x), Math.round(y), i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
  }
  ctx.globalAlpha = 1;
}

function drawSymbol(ctx: CanvasRenderingContext2D, view: View, time: number) {
  const faces: { points: ScreenPoint[]; z: number; fill: string; border: string }[] = [];
  const hover = Math.sin(time * 1.25) * .115;
  for (const block of blocks) {
    const [x, y, z] = block.position;
    const sideOffset = x > 0 ? Math.sin(time * 1.25 - .4) * .09 : hover;
    for (const face of edges) {
      if (rotate(face.normal, view)[2] <= 0) continue;
      const points = face.points.map(([a,b,c]) => project([x+a*.377, y+b*.377+sideOffset, z+c*.43], view));
      const depth = points.reduce((sum, point) => sum + point[2], 0) / 4;
      faces.push({ points, z: depth, fill: block.palette[face.side], border: block.border });
    }
  }
  faces.sort((a, b) => a.z - b.z);
  for (const face of faces) {
    polygon(ctx, face.points);
    ctx.fillStyle = face.fill;
    ctx.fill();
    ctx.strokeStyle = face.border;
    ctx.stroke();
  }
}

type Model = 'cubit' | 'symbol';
type Angle = 'isometric' | 'front' | 'side' | 'back';

const angles: Record<Angle, { yaw: number; pitch: number }> = {
  isometric: { yaw: -.94, pitch: .39 },
  front: { yaw: 0, pitch: 0 },
  side: { yaw: -Math.PI / 2, pitch: 0 },
  back: { yaw: -Math.PI, pitch: 0 },
};

export function mountBitScene(figure: HTMLElement) {
  const stage = figure.querySelector<HTMLElement>('[data-bit-stage]');
  const canvas = figure.querySelector<HTMLCanvasElement>('[data-bit-canvas]');
  const button = figure.querySelector<HTMLButtonElement>('[data-bit-toggle]');
  const fallback = figure.querySelector<HTMLElement>('[data-bit-fallback]');
  const controls = figure.querySelector<HTMLElement>('[data-bit-controls]');
  const views = figure.querySelector<HTMLElement>('[data-bit-views]');
  const description = figure.querySelector<HTMLElement>('[data-bit-description]');
  const context = canvas?.getContext('2d');
  if (!stage || !canvas || !context || !button || !fallback || !controls || !views || !description) return;
  const surface = stage, drawing = canvas, ctx = context, toggle = button;
  const angleControls = views, modelDescription = description;
  const modelButtons = Array.from(controls.querySelectorAll<HTMLButtonElement>('[data-bit-model]'));
  const angleButtons = Array.from(controls.querySelectorAll<HTMLButtonElement>('[data-bit-angle]'));
  const drawCubit = createCubitRenderer();

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let model: Model = 'cubit';
  let angle: Angle = 'isometric';
  let manual: boolean | undefined;
  let visible = true;
  let frame = 0;
  let last = 0;
  let time = 0;
  let pose = { ...angles.isometric };
  let pointer = { x: 0, y: 0 };

  function running() { return manual ?? !motion.matches; }

  function targetPose() {
    if (model === 'symbol') {
      return {
        yaw: -.32 + Math.sin(time * .47) * .35 + pointer.x * .33,
        pitch: -.33 + Math.sin(time * .5) * .045 + pointer.y * .18,
      };
    }
    const base = angles[angle];
    if (angle !== 'isometric' || !running()) return base;
    return {
      yaw: base.yaw + Math.sin(time * .65) * .115 + pointer.x * .29,
      pitch: base.pitch + Math.sin(time * .57) * .025 + pointer.y * .125,
    };
  }

  function paint() {
    const { width, height } = drawing;
    if (!width || !height) return;
    const cubit = model === 'cubit';
    const view = {
      width, height, ...pose,
      scale: cubit ? Math.min(width / 7.8, height / 6.65) : Math.min(width / 12.45, height / 7.6),
    };
    drawBackdrop(ctx, view, time, cubit ? -2.31 : -2.48);
    if (cubit) drawCubit(ctx, view, time, running());
    else drawSymbol(ctx, view, time);
  }

  function tick(stamp: number) {
    frame = 0;
    if (!running() || !visible || document.hidden) return;
    if (!last) last = stamp;
    if (stamp - last >= 30) {
      time += Math.min(stamp - last, 55) / 1000;
      last = stamp;
      const target = targetPose();
      const dyaw = target.yaw - pose.yaw;
      pose.yaw += Math.atan2(Math.sin(dyaw), Math.cos(dyaw)) * .2;
      pose.pitch += (target.pitch - pose.pitch) * .2;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    const active = running();
    toggle.textContent = active ? 'Pausar animación' : 'Activar animación';
    figure.dataset.motion = active ? 'playing' : 'still';
    const shouldRun = active && visible && !document.hidden;
    if (!shouldRun && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    } else if (shouldRun && !frame) {
      frame = requestAnimationFrame(tick);
    }
  }

  function resize() {
    const bounds = surface.getBoundingClientRect();
    drawing.width = Math.max(1, Math.floor(Math.min(680, bounds.width)));
    drawing.height = Math.max(1, Math.floor(drawing.width * (bounds.height / (bounds.width || 1))));
    paint();
  }

  function selectModel(next: Model) {
    model = next;
    pointer = { x: 0, y: 0 };
    figure.dataset.model = next;
    angleControls.hidden = next !== 'cubit';
    modelDescription.textContent = next === 'cubit' ? 'Cubit, mascota de 1Bit' : 'Símbolo de 1Bit';
    modelButtons.forEach((control) => control.setAttribute('aria-pressed', String(control.dataset.bitModel === model)));
    pose = { ...targetPose() };
    paint();
  }

  fallback.hidden = true;
  drawing.hidden = false;
  toggle.hidden = false;
  controls.hidden = false;
  resize();
  new ResizeObserver(resize).observe(surface);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(surface);
  surface.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch' || !running() || (model === 'cubit' && angle !== 'isometric')) return;
    const box = surface.getBoundingClientRect();
    pointer = { x: (event.clientX - box.left) / box.width * 2 - 1, y: (event.clientY - box.top) / box.height * 2 - 1 };
  });
  surface.addEventListener('pointerleave', () => { pointer = { x: 0, y: 0 }; });
  modelButtons.forEach((control) => control.addEventListener('click', () => selectModel(control.dataset.bitModel === 'symbol' ? 'symbol' : 'cubit')));
  angleButtons.forEach((control) => control.addEventListener('click', () => {
    angle = control.dataset.bitAngle as Angle;
    pointer = { x: 0, y: 0 };
    angleButtons.forEach((item) => item.setAttribute('aria-pressed', String(item.dataset.bitAngle === angle)));
    if (!running()) {
      pose = { ...targetPose() };
      paint();
    }
  }));
  toggle.addEventListener('click', () => { manual = !running(); sync(); paint(); });
  motion.addEventListener('change', () => {
    manual = undefined;
    if (!running()) { pointer = { x: 0, y: 0 }; pose = { ...targetPose() }; paint(); }
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  sync();
}
