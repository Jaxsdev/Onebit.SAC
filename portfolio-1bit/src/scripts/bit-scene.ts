type Point = [number, number, number];
type ScreenPoint = [number, number, number];
type Block = { position: Point; palette: string[]; border: string };
type Face = { points: Point[]; normal: Point; side: number };
type View = { yaw: number; pitch: number; width: number; height: number; scale: number };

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

function rotate([x, y, z]: Point, { yaw, pitch }: View): Point {
  const depth = -x * Math.sin(yaw) + z * Math.cos(yaw);
  return [
    x * Math.cos(yaw) + z * Math.sin(yaw),
    y * Math.cos(pitch) - depth * Math.sin(pitch),
    y * Math.sin(pitch) + depth * Math.cos(pitch),
  ];
}

function project(point: Point, view: View): ScreenPoint {
  const [x, y, z] = rotate(point, view);
  const perspective = 1 + z * .025;
  return [
    Math.round(view.width * .5 + x * view.scale * perspective),
    Math.round(view.height * .47 - y * view.scale * perspective),
    z,
  ];
}

function polygon(ctx: CanvasRenderingContext2D, points: ScreenPoint[]) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
}

function drawFloor(ctx: CanvasRenderingContext2D, view: View) {
  const size = 8;
  for (let i = -size; i <= size; i++) {
    const endPairs: [Point, Point][] = [
      [[i, -2.48, -7], [i, -2.48, 7]],
      [[-size, -2.48, i], [size, -2.48, i]],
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

function drawScene(ctx: CanvasRenderingContext2D, view: View, time: number) {
  ctx.clearRect(0, 0, view.width, view.height);
  const glow = ctx.createRadialGradient(view.width*.35, view.height*.49, 9, view.width*.39, view.height*.54, view.width*.47);
  glow.addColorStop(0, '#ff5b2824');
  glow.addColorStop(.65, '#ff5b2808');
  glow.addColorStop(1, '#ff5b2800');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, view.width, view.height);
  drawFloor(ctx, view);

  for (let i = 0; i < 24; i++) {
    const x = ((i * 37 + 19) % 97) / 97 * view.width;
    const y = ((i * 71 + 4) % 89) / 89 * view.height;
    ctx.globalAlpha = .13 + .24 * (1 + Math.sin(i * .75 + time * 1.1)) / 2;
    ctx.fillStyle = i % 3 === 0 ? '#ff602d' : '#bcbcc0';
    ctx.fillRect(Math.round(x), Math.round(y), i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
  }
  ctx.globalAlpha = 1;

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

export function mountBitScene(figure: HTMLElement) {
  const stage = figure.querySelector<HTMLElement>('[data-bit-stage]');
  const canvas = figure.querySelector<HTMLCanvasElement>('[data-bit-canvas]');
  const button = figure.querySelector<HTMLButtonElement>('[data-bit-toggle]');
  const fallback = figure.querySelector<HTMLElement>('[data-bit-fallback]');
  const context = canvas?.getContext('2d');
  if (!stage || !canvas || !context || !button || !fallback) return;
  const surface = stage, drawing = canvas, ctx = context, toggle = button;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let manual: boolean | undefined;
  let visible = true;
  let frame = 0;
  let last = 0;
  let time = 0;
  let pointer = { x: 0, y: 0 };
  let eased = { x: 0, y: 0 };

  function running() { return manual ?? !motion.matches; }

  function paint() {
    const { width, height } = drawing;
    if (!width || !height) return;
    drawScene(ctx, {
      width, height, scale: Math.min(width / 12.45, height / 7.6),
      yaw: -.32 + Math.sin(time * .47)*.35 + eased.x*.33,
      pitch: -.33 + Math.sin(time * .5)*.045 + eased.y*.18,
    }, time);
  }

  function tick(stamp: number) {
    frame = 0;
    if (!running() || !visible || document.hidden) return;
    if (!last) last = stamp;
    if (stamp - last >= 27) {
      time += Math.min(stamp - last, 55) / 1000;
      last = stamp;
      eased.x += (pointer.x - eased.x) * .09;
      eased.y += (pointer.y - eased.y) * .09;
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

  fallback.hidden = true;
  drawing.hidden = false;
  toggle.hidden = false;
  resize();
  new ResizeObserver(resize).observe(surface);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(surface);
  surface.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch' || !running()) return;
    const box = surface.getBoundingClientRect();
    pointer = { x: (event.clientX - box.left) / box.width * 2 - 1, y: (event.clientY - box.top) / box.height * 2 - 1 };
  });
  surface.addEventListener('pointerleave', () => { pointer = { x: 0, y: 0 }; });
  toggle.addEventListener('click', () => { manual = !running(); sync(); });
  motion.addEventListener('change', () => { manual = undefined; sync(); });
  document.addEventListener('visibilitychange', sync);
  sync();
}
