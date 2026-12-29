(() => {
  'use strict';

  // Sans JavaScript, toutes les réponses restent lisibles sous le titre.
  const list = document.querySelector('.pc-tabs');
  const tabs = Array.from(list.querySelectorAll('button'));
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current;

  function moveUnderline() {
    const tab = tabs[current];
    list.style.setProperty('--tab-x', tab.offsetLeft + 'px');
    list.style.setProperty('--tab-y', tab.offsetTop + tab.offsetHeight + 'px');
    list.style.setProperty('--tab-width', tab.offsetWidth + 'px');
  }

  function select(index) {
    current = index;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    moveUnderline();
  }

  list.setAttribute('role', 'tablist');
  tabs.forEach((tab, i) => {
    const panel = panels[i];
    tab.id = 'tab-' + panel.id;
    tab.setAttribute('role', 'tab');
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    tab.addEventListener('click', () => select(i));
  });
  list.hidden = false;
  select(Math.max(0, panels.findIndex(panel => '#' + panel.id === location.hash)));
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(moveUnderline);
    tabs.forEach(tab => observer.observe(tab));
  } else {
    window.addEventListener('resize', moveUnderline);
  }
  list.addEventListener('keydown', event => {
    const keys = {
      ArrowRight: (current + 1) % tabs.length,
      ArrowLeft: (current + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    select(keys[event.key]);
    tabs[current].focus();
  });
  requestAnimationFrame(() => list.classList.add('ready'));

  // La FAQ conserve son comportement natif sans animation et au clavier.
  document.querySelectorAll('.pc-faq details').forEach(item => {
    const summary = item.querySelector('summary');
    const answer = item.querySelector('div');
    let transition;
    summary.addEventListener('click', event => {
      if (reduced.matches || !answer.animate) return;
      event.preventDefault();
      const opening = !item.open || item.classList.contains('closing');
      const from = item.open ? answer.getBoundingClientRect().height : 0;
      if (transition) transition.cancel();
      item.open = true;
      item.classList.toggle('closing', !opening);
      const to = opening ? answer.scrollHeight : 0;
      transition = answer.animate(
        [{height: from + 'px'}, {height: to + 'px'}],
        {duration: 220, easing: 'ease-in-out'}
      );
      transition.onfinish = () => {
        item.open = opening;
        item.classList.remove('closing');
        transition = null;
      };
    });
  });
})();
