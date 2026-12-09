function initializeChartPresentation() {
  const tooltip = document.getElementById('chart-tooltip');
  const roots = [...document.querySelectorAll('.chart, .change-chart, .dot-chart, .tax-chart, #q9-chart, #q10-chart, #map-markers')];
  let active = null;
  let previousDescription = null;
  let keyboardTooltip = false;
  let pointer = { x: 0, y: 0 };

  function hideTooltip() {
    if (active) {
      if (previousDescription === null) active.removeAttribute('aria-describedby');
      else active.setAttribute('aria-describedby', previousDescription);
    }
    tooltip.hidden = true;
    active = null;
    previousDescription = null;
  }

  function positionTooltip(x, y) {
    const bounds = tooltip.getBoundingClientRect();
    tooltip.style.left = `${Math.max(8, Math.min(innerWidth - bounds.width - 8, x + 12))}px`;
    tooltip.style.top = `${Math.max(8, Math.min(innerHeight - bounds.height - 8, y + 12))}px`;
  }

  function showTooltip(target, x, y, keyboard = false) {
    if (active !== target) {
      hideTooltip();
      active = target;
      previousDescription = target.getAttribute('aria-describedby');
      target.setAttribute('aria-describedby', 'chart-tooltip');
    }
    tooltip.textContent = target.dataset.tooltip;
    keyboardTooltip = keyboard;
    tooltip.hidden = false;
    positionTooltip(x, y);
  }

  function addScale(root) {
    const maximum = Number(root.dataset.axisMax);
    const existing = root.querySelector('.chart-scale');
    if (!root.dataset.axisMax || !Number.isFinite(maximum)) {
      existing?.remove();
      return;
    }
    const signature = `${maximum}-${root.dataset.axisUnit}`;
    if (existing?.dataset.signature === signature) return;
    const scale = existing || document.createElement('div');
    scale.className = 'chart-scale';
    scale.dataset.signature = signature;
    scale.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.textContent = 'City, state';
    const ticks = document.createElement('span');
    ticks.className = 'scale-ticks';
    for (const value of [0, maximum]) {
      const tick = document.createElement('span');
      tick.textContent = root.dataset.axisUnit === 'price' ? money.format(value) : `${value.toFixed(1)} d`;
      ticks.append(tick);
    }
    const value = document.createElement('span');
    value.className = 'scale-value';
    value.textContent = root.id === 'q2-chart' ? 'Median / mean' : root.dataset.axisUnit === 'price' ? 'Median price' : 'Median days';
    scale.replaceChildren(label, ticks, value);
    if (!existing) root.prepend(scale);
  }

  function markMedian(root) {
    if (root.id !== 'q10-chart' || root.dataset.median === '') return;
    const median = Number(root.dataset.median);
    const columns = root.querySelectorAll('.column');
    if (!columns.length || !Number.isFinite(median) || root.querySelector('.median-line')) return;
    root.style.setProperty('--median-position', `${median / columns.length * 100}%`);
    const line = document.createElement('span');
    line.className = 'median-line';
    line.setAttribute('aria-hidden', 'true');
    const caption = document.createElement('span');
    caption.className = 'median-caption';
    caption.setAttribute('aria-hidden', 'true');
    caption.textContent = `Median ${median.toFixed(1)} mi`;
    root.append(line, caption);
  }

  function enhance(root) {
    if (active && !active.isConnected) hideTooltip();
    addScale(root);
    markMedian(root);
    for (const target of root.querySelectorAll('.row, .metric-row, .column, .map-marker')) {
      let description;
      if (target.classList.contains('map-marker')) {
        description = `${target.dataset.city}\nSelect to filter the exploration results.`;
        target.querySelector('title')?.remove();
      } else if (target.classList.contains('column')) {
        description = target.getAttribute('aria-label');
        target.removeAttribute('title');
      } else {
        const label = target.querySelector('.city, .metric-label');
        const value = target.querySelector('.price, .q2-value, .metric-value');
        if (!label || !value) continue;
        description = `${label.textContent}\n${value.innerText}`;
      }
      target.dataset.tooltip = description;
      if (!target.hasAttribute('tabindex')) target.tabIndex = 0;
      if (!target.hasAttribute('role')) target.setAttribute('role', 'img');
      if (!target.hasAttribute('aria-label')) target.setAttribute('aria-label', description);
    }
  }

  for (const root of roots) {
    enhance(root);
    new MutationObserver(() => enhance(root)).observe(root, { childList: true, subtree: true });
  }
  document.addEventListener('pointerover', event => {
    if (active && keyboardTooltip && document.activeElement === active) return;
    pointer = { x: event.clientX, y: event.clientY };
    const target = event.target.closest('[data-tooltip]');
    if (target && target !== active) showTooltip(target, event.clientX, event.clientY);
  });
  document.addEventListener('pointermove', event => {
    pointer = { x: event.clientX, y: event.clientY };
    if (active && !tooltip.hidden && !keyboardTooltip) positionTooltip(pointer.x, pointer.y);
  });
  document.addEventListener('pointerout', event => {
    if (active && !keyboardTooltip && event.target.closest('[data-tooltip]') === active && !active.contains(event.relatedTarget)) hideTooltip();
  });
  document.addEventListener('focusin', event => {
    const target = event.target.closest('[data-tooltip]');
    if (target) {
      const bounds = target.getBoundingClientRect();
      showTooltip(target, bounds.left + bounds.width / 2, bounds.bottom, true);
    }
  });
  document.addEventListener('focusout', event => {
    if (active && event.target.closest('[data-tooltip]') === active && !active.contains(event.relatedTarget)) hideTooltip();
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') hideTooltip(); });
  window.addEventListener('scroll', () => {
    if (!active) return;
    const bounds = active.getBoundingClientRect();
    if (bounds.bottom < 0 || bounds.top > innerHeight) hideTooltip();
    else if (keyboardTooltip) positionTooltip(bounds.left + bounds.width / 2, bounds.bottom);
    else if (pointer.x >= bounds.left && pointer.x <= bounds.right && pointer.y >= bounds.top && pointer.y <= bounds.bottom) positionTooltip(pointer.x, pointer.y);
    else hideTooltip();
  }, true);
  window.addEventListener('resize', hideTooltip);
}
