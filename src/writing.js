try {
  const settings = JSON.parse(localStorage.getItem('construct-settings'));
  if (settings?.motion === 'reduced') document.documentElement.classList.add('reduced-motion');
} catch { /* The OS motion preference also works without local storage. */ }

function setupChapters(menu) {
  const toggle = document.querySelector('.toggle');
  toggle.hidden = false;
  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      const current = menu.querySelector('[aria-current]') || menu.querySelector('a');
      current.focus({ preventScroll: true });
      menu.scrollTop = current.offsetTop - menu.clientHeight / 2;
    }
  }
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
  matchMedia('(max-width: 980px)').addEventListener('change', () => setOpen(false));
}

function trackReading() {
  const progress = document.querySelector('.progress');
  const links = [...document.querySelectorAll('#chapters a')];
  const headings = [...document.querySelectorAll('.prose h2')];
  let current;
  function update() {
    const distance = document.documentElement.scrollHeight - innerHeight;
    const ratio = distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 1;
    const threshold = Math.max(116, innerHeight * .24);
    const index = ratio === 1 ? links.length - 1 : headings.findLastIndex(h => h.getBoundingClientRect().top <= threshold);
    progress.style.transform = 'scaleX(' + ratio + ')';
    const active = links[Math.max(0, index)];
    if (current === active) return;
    current?.removeAttribute('aria-current');
    active?.setAttribute('aria-current', 'location');
    current = active;
  }
  new ResizeObserver(update).observe(document.body);
  window.addEventListener('resize', update);
  window.addEventListener('scroll', update, { passive: true });
  update();
}

function setupFigures(dialog) {
  const zoom = dialog.querySelector('.zoom');
  const original = zoom.querySelector('img');
  for (const image of document.querySelectorAll('.prose img')) {
    const link = image.closest('a');
    if (link && !link.classList.contains('overview')) continue;
    const trigger = link || image;
    if (!link) {
      image.tabIndex = 0;
      image.setAttribute('role', 'button');
      image.setAttribute('aria-label', '放大查看' + image.alt);
      image.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        image.click();
      });
    }
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      zoom.classList.remove('full');
      original.src = link?.href || image.currentSrc || image.src;
      original.alt = image.alt || trigger.textContent;
      dialog.showModal();
    });
  }
  original.addEventListener('click', event => {
    const x = event.offsetX / original.width;
    const y = event.offsetY / original.height;
    if (zoom.classList.toggle('full')) {
      zoom.scrollLeft = x * original.width - zoom.clientWidth / 2;
      zoom.scrollTop = y * original.height - zoom.clientHeight / 2;
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}

const chapters = document.getElementById('chapters');
if (chapters) setupChapters(chapters);
if (document.querySelector('.reader')) {
  trackReading();
  setupFigures(document.querySelector('dialog'));
}
