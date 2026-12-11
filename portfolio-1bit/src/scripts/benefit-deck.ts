const interval = 6000;
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

for (const deck of document.querySelectorAll<HTMLElement>('[data-benefit-deck]')) {
  const cards = Array.from(deck.querySelectorAll<HTMLElement>('[data-benefit-card]'));
  const stack = deck.querySelector<HTMLElement>('[data-benefit-stack]');
  const progress = deck.querySelector<HTMLElement>('[data-benefit-progress]');
  const status = deck.querySelector<HTMLElement>('[data-benefit-status]');
  const help = deck.querySelector<HTMLElement>('[data-benefit-help]');
  const summary = deck.querySelector<HTMLElement>('[data-benefit-summary]');
  if (cards.length < 3 || !stack || !progress || !status || !help || !summary) continue;

  const track = stack, meter = progress, speech = status, instructions = help, readerCards = summary;
  let current = 0;
  let previousCard = -1;
  let cleanup = 0;
  let elapsed = 0;
  let last = 0;
  let frame = 0;
  let visible = true;
  let hovered = false;
  let focused = false;
  let paused = false;

  const canMove = () => !motion.matches && visible && !hovered && !focused && !paused && !document.hidden;
  function draw() {
    cards.forEach((card, index) => {
      const position = (index - current + cards.length) % cards.length;
      card.dataset.depth = position === 0 ? 'front' : index === previousCard ? 'exit'
        : position === 1 ? 'next' : position === 2 ? 'last' : 'hidden';
    });
    deck.style.setProperty('--benefit-progress', String(elapsed / interval));
  }

  function change(direction: number, announce = false) {
    window.clearTimeout(cleanup);
    previousCard = current;
    current = (current + direction + cards.length) % cards.length;
    elapsed = 0;
    draw();
    cleanup = window.setTimeout(() => { previousCard = -1; draw(); }, 525);
    if (announce) speech.textContent = cards[current].dataset.title || '';
  }

  function tick(now: number) {
    frame = 0;
    if (!canMove()) return;
    if (last) elapsed += Math.min(now - last, 120);
    last = now;
    if (elapsed >= interval) change(1);
    else deck.style.setProperty('--benefit-progress', String(elapsed / interval));
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    deck.dataset.paused = String(!canMove());
    if (canMove()) {
      if (!frame) frame = requestAnimationFrame(tick);
    } else {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    }
  }

  function setLayout() {
    const animated = !motion.matches;
    deck.dataset.layout = animated ? 'stack' : 'static';
    meter.hidden = !animated;
    instructions.hidden = !animated;
    readerCards.hidden = !animated;
    if (animated) {
      deck.tabIndex = 0;
      deck.setAttribute('aria-describedby', 'benefit-help');
      track.removeAttribute('tabindex');
      track.setAttribute('aria-hidden', 'true');
      track.scrollLeft = 0;
    } else {
      deck.removeAttribute('tabindex');
      deck.removeAttribute('aria-describedby');
      track.tabIndex = 0;
      track.removeAttribute('aria-hidden');
    }
    draw();
    sync();
  }

  deck.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') { hovered = true; sync(); }
  });
  deck.addEventListener('pointerleave', () => { hovered = false; sync(); });
  deck.addEventListener('focusin', () => { focused = true; sync(); });
  deck.addEventListener('focusout', (event) => {
    if (!(event.relatedTarget instanceof Node) || !deck.contains(event.relatedTarget)) {
      focused = false;
      sync();
    }
  });
  deck.addEventListener('keydown', (event) => {
    if (motion.matches || event.target !== deck) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      change(event.key === 'ArrowLeft' ? -1 : 1, true);
    } else if (event.key === ' ') {
      event.preventDefault();
      paused = !paused;
      speech.textContent = paused ? 'Rotación de tarjetas en pausa.' : 'La rotación continuará cuando salgas del panel.';
      sync();
    }
  });

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(deck);
  motion.addEventListener('change', setLayout);
  document.addEventListener('visibilitychange', sync);
  setLayout();
}
