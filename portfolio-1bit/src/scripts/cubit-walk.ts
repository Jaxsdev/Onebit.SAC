import { createCubitRenderer } from './cubit-renderer';

const WIDTH = 112;
const HEIGHT = 100;
const SPEED = 61;
const HELLO = 3.25;

export function mountCubitWalk(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>('[data-cubit-track]');
  const roamer = root.querySelector<HTMLElement>('[data-cubit-roamer]');
  const target = root.querySelector<HTMLButtonElement>('[data-cubit-greet]');
  const toggle = root.querySelector<HTMLButtonElement>('[data-cubit-walk-toggle]');
  const canvas = root.querySelector<HTMLCanvasElement>('[data-cubit-walker]');
  const speech = root.querySelector<HTMLElement>('[data-cubit-greeting]');
  const context = canvas?.getContext('2d');
  if (!track || !roamer || !target || !toggle || !speech || !context) return;

  const rail = track, walker = roamer, character = target, control = toggle, message = speech, ctx = context;
  const draw = createCubitRenderer();
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches;
  let shown = true;
  let hovered = false;
  let focused = false;
  let x = 0;
  let rightmost = 0;
  let pace = 0;
  let direction = 1;
  let yaw = paused ? -.32 : 1.07;
  let greeting = 0;
  let frame = 0;
  let previous = 0;

  function moving() { return !paused && !hovered && !focused; }

  function render() {
    const facing = greeting > 0 || (paused && motion.matches);
    const wish = facing ? -.19 : direction * 1.07;
    if (motion.matches) yaw = wish;
    else yaw += (wish - yaw) * .27;
    const greetingElapsed = HELLO - greeting;
    const wave = greeting > 0 && !motion.matches
      ? Math.min(1, Math.max(0, (greetingElapsed - .12) * 4), greeting * 3) * (.81 + Math.sin(greetingElapsed * 10.5) * .18)
      : 0;
    walker.style.transform = `translate3d(${Math.round(x)}px,0,0)`;
    if (greeting > 0) {
      const width = message.offsetWidth;
      const after = x + 84, before = x + 30 - width;
      const desired = after + width <= rail.clientWidth ? after : before;
      message.style.left = `${Math.max(0, Math.min(rail.clientWidth - width, desired)) - x}px`;
    }
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = '#0009';
    ctx.beginPath();
    ctx.ellipse(WIDTH / 2, HEIGHT * .81, 32, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    draw(ctx, {
      width: WIDTH, height: HEIGHT, scale: 13.5, yaw,
      pitch: .2 + wave * .12,
    }, pace, false, {
      stride: moving() && !greeting ? pace * 9.6 : undefined,
      wave,
    });
  }

  function tick(now: number) {
    frame = 0;
    let dt = previous ? (now - previous) / 1000 : 0;
    previous = now;
    dt = Math.min(dt, .06);
    if (greeting > 0) {
      greeting = Math.max(0, greeting - dt);
      if (greeting === 0) message.textContent = '';
    } else if (moving()) {
      x += direction * SPEED * dt;
      pace += dt;
      if (x >= rightmost || x <= 0) {
        x = Math.max(0, Math.min(rightmost, x));
        direction = x <= 0 ? 1 : -1;
      }
    }
    render();
    sync();
  }

  function sync() {
    const needed = shown && !document.hidden && (moving() || greeting > 0);
    if (needed && !frame) frame = requestAnimationFrame(tick);
    else if (!needed) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
    }
  }

  function label() {
    control.textContent = paused ? 'Reanudar paseo' : 'Pausar paseo';
  }

  function resize() {
    rightmost = Math.max(0, rail.clientWidth - walker.offsetWidth);
    x = Math.min(rightmost, x);
    render();
  }

  root.hidden = false;
  x = Math.min(96, Math.max(0, (rail.clientWidth - walker.offsetWidth) * .22));
  label();
  resize();

  new ResizeObserver(resize).observe(rail);
  new IntersectionObserver(([entry]) => { shown = entry.isIntersecting; sync(); }).observe(root);
  character.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'touch') { hovered = true; render(); sync(); }
  });
  character.addEventListener('pointerleave', () => { hovered = false; sync(); });
  character.addEventListener('focus', () => { focused = character.matches(':focus-visible'); render(); sync(); });
  character.addEventListener('blur', () => { focused = false; sync(); });
  character.addEventListener('click', () => {
    greeting = HELLO;
    message.textContent = '¡Hola! Soy Cubit.';
    render();
    sync();
  });
  control.addEventListener('click', () => { paused = !paused; label(); render(); sync(); });
  motion.addEventListener('change', () => { paused = motion.matches; label(); render(); sync(); });
  document.addEventListener('visibilitychange', sync);
  sync();
}
