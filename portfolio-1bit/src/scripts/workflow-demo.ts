const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const messages = ['Registrando pedido…', 'Revisando existencias…', 'Pedido listo para preparar.'];

for (const section of document.querySelectorAll<HTMLElement>('[data-workflow]')) {
  const controls = section.querySelector<HTMLElement>('[data-workflow-controls]');
  const trigger = section.querySelector<HTMLButtonElement>('[data-workflow-run]');
  const status = section.querySelector<HTMLElement>('[data-workflow-status]');
  const steps = Array.from(section.querySelectorAll<HTMLElement>('[data-workflow-step]'));
  if (!controls || !trigger || !status || !steps.length) continue;
  controls.hidden = false;

  let playing = false;
  trigger.addEventListener('click', () => {
    if (playing) return;
    playing = true;
    trigger.setAttribute('aria-disabled', 'true');
    function show(index: number) {
      steps.forEach((step, position) => {
        step.dataset.state = position < index ? 'done' : position === index ? 'active' : 'waiting';
        if (index === position) step.setAttribute('aria-current', 'step');
        else step.removeAttribute('aria-current');
      });
      status!.textContent = messages[index];
    }
    function finish() {
      trigger!.removeAttribute('aria-disabled');
      trigger!.textContent = 'Repetir simulación';
      playing = false;
    }
    if (reduced.matches) {
      show(steps.length - 1);
      finish();
      return;
    }
    show(0);
    window.setTimeout(() => show(1), 600);
    window.setTimeout(() => { show(2); finish(); }, 1250);
  });
}
