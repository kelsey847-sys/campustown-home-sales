function initializeReportNavigation() {
  const navigation = document.querySelector('.section-nav');
  const links = [...navigation.querySelectorAll('a')];
  const targets = links.map(link => document.querySelector(link.getAttribute('href')));
  function update() {
    const threshold = navigation.getBoundingClientRect().bottom + 48;
    let current = -1;
    for (const [index, target] of targets.entries()) if (target.getBoundingClientRect().top <= threshold) current = index;
    for (const [index, link] of links.entries()) {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  document.fonts.ready.then(update);
  update();
}
